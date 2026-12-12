# "Bill 50 hazaar... bas 2,500 bhar do?" — Hinglish explainer script (credit card minimum amount due trap).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Bill aaya", "बिल आया", "Bill", "y"),
                  ("50 HAZAAR...", "पचास हज़ार...", "50 HAZAAR", "r"),
                  ("bank bola,", "बैंक बोला,", "bank", "y"),
                  ("bas 2,500", "बस पच्चीस सौ", "2,500", "g"),
                  ("bhar do!", "भर दो!", "", "")]),
    (1.10, 0.30, [("Itna meherbaan", "इतना मेहरबान", "meherbaan", "y"),
                  ("kyun?", "क्यों?", "kyun", "y")]),
    (1.10, 0.30, [("Baaki pe byaaj...", "बाकी पे ब्याज...", "byaaj", "r"),
                  ("mahine ka 3%,", "महीने का तीन परसेंट,", "3%", "r"),
                  ("saal ka 36%!", "साल का छत्तीस परसेंट!", "36%", "r")]),
    (1.10, 0.30, [("Kharidari ke", "खरीदारी के", "Kharidari", "y"),
                  ("din se hi.", "दिन से ही.", "din", "y")]),
    (1.10, 0.30, [("Saal bhar me", "साल भर में", "Saal", "y"),
                  ("27 hazaar bhare...", "सत्ताईस हज़ार भरे...", "27 hazaar", "y")]),
    (1.10, 0.40, [("karz ghata", "कर्ज़ घटा", "karz", "y"),
                  ("sirf 10 HAZAAR!", "सिर्फ़ दस हज़ार!", "10 HAZAAR", "r")]),
    (1.10, 0.00, [("Paise ke", "पैसे के", "Paise", "y"),
                  ("aise raaz...", "ऐसे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
