# "Quantum computer tumhare bank ka taala todega?!" — Hinglish quantum explainer script.
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
LINES = [
    (1.10, 0.30, [("Tumhare bank app pe", "तुम्हारे बैंक ऐप पे", "bank", "y"),
                  ("ganit ka taala hai.", "गणित का ताला है।", "taala", "y")]),
    (1.10, 0.25, [("Badi sankhya ke", "बड़ी संख्या के", "sankhya", "y"),
                  ("factor dhoondhna...", "फ़ैक्टर ढूँढना...", "factor", "y"),
                  ("computer ke bas", "कंप्यूटर के बस", "computer", "y"),
                  ("ka nahi.", "का नहीं।", "nahi", "r")]),
    (1.10, 0.25, [("Par bada quantum computer", "पर बड़ा क्वांटम कंप्यूटर", "quantum", "y"),
                  ("ise tod sakta hai!", "इसे तोड़ सकता है!", "tod", "r")]),
    (1.10, 0.25, [("Abhi machines", "अभी मशीनें", "machines", "y"),
                  ("chhoti hain,", "छोटी हैं,", "chhoti", "y"),
                  ("lakhon qubits chahiye.", "लाखों क्यूबिट्स चाहिए।", "lakhon", "r")]),
    (1.10, 0.35, [("Ab quantum-proof", "अब क्वांटम-प्रूफ़", "quantum-proof", "g"),
                  ("taale lag rahe hain.", "ताले लग रहे हैं।", "taale", "y")]),
    (1.10, 0.00, [("Quantum ke", "क्वांटम के", "Quantum", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
