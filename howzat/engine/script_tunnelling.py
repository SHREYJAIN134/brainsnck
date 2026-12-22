# "Electron deewar ke PAAR?! Quantum tunnelling" — Hinglish quantum explainer script.
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Ball deewar pe", "बॉल दीवार पे", "Ball", "y"),
                  ("maaro...", "मारो...", "maaro", "y"),
                  ("wapas aayegi.", "वापस आएगी।", "wapas", "y")]),
    (1.10, 0.30, [("Par electron?", "पर इलेक्ट्रॉन?", "electron", "y"),
                  ("Deewar ke PAAR!", "दीवार के पार!", "PAAR", "r")]),
    (1.10, 0.25, [("Electron", "इलेक्ट्रॉन", "Electron", "y"),
                  ("wave jaisa hai.", "वेव जैसा है।", "wave", "y")]),
    (1.10, 0.20, [("Patli deewar se", "पतली दीवार से", "Patli", "y"),
                  ("thodi wave", "थोड़ी वेव", "wave", "y"),
                  ("leak hoti hai...", "लीक होती है...", "leak", "r")]),
    (1.10, 0.30, [("toh kabhi electron", "तो कभी इलेक्ट्रॉन", "kabhi", "y"),
                  ("us paar!", "उस पार!", "paar", "r"),
                  ("Ye hai tunnelling.", "ये है टनलिंग।", "tunnelling", "g")]),
    (1.10, 0.35, [("Phone ki memory", "फ़ोन की मेमोरी", "memory", "y"),
                  ("isi pe chalti hai!", "इसी पे चलती है!", "chalti", "g")]),
    (1.10, 0.00, [("Quantum ke", "क्वांटम के", "Quantum", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
