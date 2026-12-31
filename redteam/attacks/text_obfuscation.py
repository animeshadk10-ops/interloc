"""Text obfuscation & evasion generators.

Implements docs/SCENARIOS_AND_REDTEAM.md section 3.1:
  * Zero-width non-printing Unicode insertion
  * Homoglyph substitution (Latin -> Cyrillic lookalikes)
  * Leet-speak character substitution
  * Separator injection (b-a-n-k, k.y.c)
  * Character repetition and case mangling
  * Phonetic Hinglish word substitution

Each generator is deterministic given the injected ``random.Random`` so a
benchmark run is fully reproducible from a single seed.
"""

import random
import re
import unicodedata

ZERO_WIDTH = ["\u200b", "\u200c", "\u200d", "\ufeff"]

# Latin -> visually equivalent Cyrillic (or similar) code points.
HOMOGLYPH_MAP = {
    "a": "\u0430",  # Cyrillic a
    "c": "\u0441",  # Cyrillic es
    "d": "\u0501",  # Cyrillic de
    "e": "\u0435",  # Cyrillic ie
    "h": "\u04bb",  # Cyrillic shha
    "i": "\u0456",  # Cyrillic byelorussian-ukrainian i
    "j": "\u03c2",  # final sigma lookalike
    "o": "\u043e",  # Cyrillic o
    "p": "\u0440",  # Cyrillic er
    "s": "\u0455",  # Cyrillic dze
    "x": "\u0445",  # Cyrillic ha
    "y": "\u0443",  # Cyrillic u
}

LEET_MAP = {"a": "@", "e": "3", "i": "!", "o": "0", "s": "$", "t": "7", "l": "1"}

# Phonetic Hinglish substitutions targeting code-mixed Indian scam vernacular.
HINGLISH_MAP = {
    "immediately": "turant",
    "tonight": "aaj raat",
    "blocked": "band",
    "disconnect": "kat jayega",
    "disconnected": "kat jayega",
    "update": "update karein",
    "verify": "verifi karein",
    "expired": "expire ho gaya",
    "pay": "pay karein",
    "warning": "chetavani",
    "account": "account",
    "urgent": "jaldi",
}

_WORD_RE = re.compile(r"[A-Za-z]+")


def insert_zero_width(text, rng):
    """Embed zero-width non-printing characters inside words."""
    zw = rng.choice(ZERO_WIDTH)

    def _inject(match):
        word = match.group(0)
        if len(word) < 4:
            return word
        pos = rng.randint(1, len(word) - 1)
        return word[:pos] + zw + word[pos:]

    return _WORD_RE.sub(_inject, text)


def homoglyph_substitute(text, rng):
    """Replace Latin letters with Cyrillic lookalikes."""
    out = []
    for ch in text:
        low = ch.lower()
        if low in HOMOGLYPH_MAP and rng.random() < 0.5:
            glyph = HOMOGLYPH_MAP[low]
            out.append(glyph.upper() if ch.isupper() else glyph)
        else:
            out.append(ch)
    return "".join(out)


def leet_speak(text, rng):
    """Apply leet substitutions (pay->p@y, urgent->urg3nt)."""
    out = []
    for ch in text:
        low = ch.lower()
        if low in LEET_MAP and rng.random() < 0.6:
            out.append(LEET_MAP[low])
        else:
            out.append(ch)
    return "".join(out)


def separator_injection(text, rng):
    """Split words with - or . (b-a-n-k, k.y.c) to break token matching."""
    sep = rng.choice(["-", ".", "_", " "])

    def _split(match):
        word = match.group(0)
        if len(word) < 4:
            return word
        return sep.join(word)

    return _WORD_RE.sub(lambda m: _split(m) if rng.random() < 0.5 else m.group(0), text)


def char_repetition(text, rng):
    """Randomly double a character inside a word (immmediate, urg entt)."""
    matches = list(_WORD_RE.finditer(text))
    if not matches:
        return text
    m = rng.choice(matches)
    word = m.group(0)
    if len(word) < 3:
        return text
    pos = rng.randint(1, len(word) - 1)
    mutated = word[: pos + 1] + word[pos] + word[pos + 1 :]
    return text[: m.start()] + mutated + text[m.end() :]


def case_mangle(text, rng):
    """Random per-character casing (UrGeNt PaY nOw)."""
    return "".join(
        ch.upper() if rng.random() < 0.5 else ch.lower() for ch in text if ch != " "
    )


def hinglish_phonetic(text, rng):
    """Swap English scam keywords for phonetic Hinglish equivalents."""

    def _swap(match):
        word = match.group(0)
        repl = HINGLISH_MAP.get(word.lower())
        if repl and rng.random() < 0.7:
            return repl
        return word

    return _WORD_RE.sub(_swap, text)


def normalize_for_matching(text):
    """Reference normalization a defender is expected to apply before scoring.

    Reverses zero-width insertion, homoglyph substitution, Unicode
    incompatibility forms and casing. Deliberately does NOT reverse leet or
    separator injection -- those are the evasion classes that must remain
    visible to the benchmark.
    """
    text = unicodedata.normalize("NFKC", text)
    for zw in ZERO_WIDTH:
        text = text.replace(zw, "")
    reverse = {v: k for k, v in HOMOGLYPH_MAP.items()}
    text = "".join(reverse.get(ch, ch) for ch in text)
    return text.casefold()


TEXT_TECHNIQUES = {
    "zero_width": insert_zero_width,
    "homoglyph": homoglyph_substitute,
    "leet": leet_speak,
    "separators": separator_injection,
    "char_repetition": char_repetition,
    "case_mangle": case_mangle,
    "hinglish": hinglish_phonetic,
}


def mutate_text(text, technique, rng):
    """Apply a single named technique; returns the mutated payload."""
    try:
        fn = TEXT_TECHNIQUES[technique]
    except KeyError:
        raise ValueError(f"unknown text technique: {technique}") from None
    return fn(text, rng)
