"""Normalize untrusted editorial image bytes on the trusted queue runner.

The agent never needs a local checkout or image conversion executable. Only
data at a pinned commit is read; no URL fetches, branch code, or image metadata
are used. The existing admin validator still checks the resulting WebP.
"""
import base64
import binascii
import io
import re
from html.parser import HTMLParser
from urllib.parse import urlsplit

from PIL import Image, ImageOps

MAX_SOURCE_BYTES = 5_000_000
MAX_ENCODED = 4 * ((MAX_SOURCE_BYTES + 2) // 3)
MAX_PART_BYTES = 900_000
MAX_PARTS = 64
MAX_WEBP_BYTES = 150_000
MAX_PIXELS = 16_000_000
MAX_SIDE = 4096
FORMATS = {"image/png": "PNG", "image/jpeg": "JPEG", "image/webp": "WEBP"}
PART_PATTERN = re.compile(r"[A-Za-z0-9+/]+={0,2}\Z")
IMAGE_FIELDS = {"image", "sourceImage", "sourceImageParts"}


def source_mode(req):
    fields = set(req) & IMAGE_FIELDS
    if len(fields) != 1:
        raise ValueError("Supply exactly one image transport")
    return next(iter(fields))


def decode_source(mime, encoded):
    if mime not in FORMATS or not isinstance(encoded, str) or not 0 < len(encoded) <= MAX_ENCODED:
        raise ValueError("Unsupported or oversized source image")
    try:
        raw = base64.b64decode(encoded, validate=True)
    except (ValueError, binascii.Error) as exc:
        raise ValueError("Malformed source image base64") from exc
    if not 0 < len(raw) <= MAX_SOURCE_BYTES:
        raise ValueError("Source image exceeds byte limit")
    return raw


def read_parts(parts, read_part):
    if not isinstance(parts, dict) or set(parts) != {"mimeType", "count"}:
        raise ValueError("Invalid image parts manifest")
    count = parts["count"]
    if type(count) is not int or not 1 <= count <= MAX_PARTS or parts["mimeType"] not in FORMATS:
        raise ValueError("Invalid image parts count or format")
    chunks, total = [], 0
    for i in range(count):
        chunk = read_part(i)
        if not isinstance(chunk, str) or not 0 < len(chunk) <= MAX_PART_BYTES or not PART_PATTERN.fullmatch(chunk):
            raise ValueError("Malformed or oversized image part")
        if i < count - 1 and "=" in chunk:
            raise ValueError("Unexpected base64 padding in intermediate part")
        total += len(chunk)
        if total > MAX_ENCODED:
            raise ValueError("Combined image parts exceed byte limit")
        chunks.append(chunk)
    return parts["mimeType"], "".join(chunks)


def optimize(mime, encoded):
    raw = decode_source(mime, encoded)
    try:
        with Image.open(io.BytesIO(raw)) as im:
            if im.format != FORMATS[mime] or getattr(im, "n_frames", 1) != 1:
                raise ValueError("Image format mismatch or multiple frames")
            if max(im.size) > MAX_SIDE or im.width * im.height > MAX_PIXELS:
                raise ValueError("Source image dimensions exceed safety limit")
            im.verify()
        with Image.open(io.BytesIO(raw)) as im:
            im = ImageOps.exif_transpose(im)
            if im.width < 1200 or im.height < 675:
                raise ValueError("Source resolution too small; no upscaling")
            # ImageOps.fit preserves aspect ratio, center-crops and downsamples.
            im = ImageOps.fit(im.convert("RGBA"), (1200, 675), method=Image.Resampling.LANCZOS)
            rgb = Image.new("RGB", im.size, "white")
            rgb.paste(im, mask=im.getchannel("A"))
            for quality in (86, 78, 70, 62, 54, 46, 38, 30, 22):
                buf = io.BytesIO()
                rgb.save(buf, "WEBP", quality=quality, method=4)
                result = buf.getvalue()
                if len(result) <= MAX_WEBP_BYTES:
                    return "data:image/webp;base64," + base64.b64encode(result).decode("ascii")
    except (OSError, SyntaxError, Image.DecompressionBombError) as exc:
        raise ValueError("Invalid or unsafe source image") from exc
    raise ValueError("Could not optimize image within WebP byte limit")


class BodyText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.words = []
        self.links = []

    def handle_data(self, text):
        self.words.extend(text.split())

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.links.extend(v for k, v in attrs if k == "href" and isinstance(v, str))


def validate_connector_post(root, req, newsroom):
    """Additional editorial structure checks for the new connector input."""
    post = req["post"]
    rules = newsroom["seoRules"]
    if not post.get("faqs"):
        raise ValueError("Connector article requires FAQs")
    if post.get("thumbIsAiGenerated") is not True and post.get("thumbIsLicensedPhoto") is not True:
        raise ValueError("Connector image must be AI-generated or properly licensed")
    for lang in ("en", "hi"):
        parser = BodyText()
        parser.feed(post["body"][lang])
        parser.close()
        if lang == "en" and len(parser.words) < rules["minWordCountEn"]:
            raise ValueError("English article does not meet minimum word count")
        has_internal = False
        has_external = False
        for link in parser.links:
            url = urlsplit(link)
            if link.startswith("/") and not link.startswith("//") or (url.scheme == "https" and url.hostname == "indidesk.in"):
                rel = url.path.lstrip("/")
                path = (root / rel).resolve()
                if not path.is_relative_to(root.resolve()) or not (path.is_file() or (path / "index.html").is_file()):
                    raise ValueError("Connector article contains missing internal link")
                has_internal |= bool(rel)
            elif url.scheme == "https" and url.hostname:
                has_external = True
        if not has_internal or not has_external:
            raise ValueError("Connector article requires working internal and HTTPS source links in both languages")


def prepare_request(req, read_part=None):
    mode = source_mode(req)
    if mode == "image":
        return req  # Existing fully optimized envelope is unchanged.
    if mode == "sourceImage":
        value = req[mode]
        if not isinstance(value, str) or not value.startswith("data:") or ";base64," not in value:
            raise ValueError("Expected source image data URI")
        mime, encoded = value[5:].split(";base64,", 1)
    else:
        if read_part is None:
            raise ValueError("Source image parts require a pinned commit")
        mime, encoded = read_parts(req[mode], read_part)
    return {**{k: v for k, v in req.items() if k != mode}, "image": optimize(mime, encoded)}
