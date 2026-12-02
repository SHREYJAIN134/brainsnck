# "Poora kiraya... phir bhi AADHI berth kyun?" — Hinglish explainer script (RAC: one berth, two passengers, full fare each).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Poora kiraya", "पूरा किराया", "kiraya", "g"),
                  ("diya...", "दिया...", "", ""),
                  ("berth pe", "बर्थ पे", "berth", "y"),
                  ("ek ANJAAN!", "एक अनजान!", "ANJAAN!", "r")]),
    (1.10, 0.30, [("Ye RAC hai...", "ये आर ए सी है...", "RAC", "y"),
                  ("ek berth,", "एक बर्थ,", "ek berth", "y"),
                  ("do log.", "दो लोग.", "do log", "r")]),
    (1.10, 0.30, [("Dono ka kiraya", "दोनों का किराया", "Dono", "y"),
                  ("POORA.", "पूरा.", "POORA", "r")]),
    (1.10, 0.30, [("Koi na aaye...", "कोई ना आए...", "na aaye", "y"),
                  ("toh TTE", "तो टी टी ई", "TTE", "y"),
                  ("berth deta hai.", "बर्थ देता है.", "berth", "g")]),
    (1.10, 0.30, [("Warna raat bhar", "वरना रात भर", "raat bhar", "y"),
                  ("aadhi seat.", "आधी सीट.", "aadhi seat", "r")]),
    (1.10, 0.40, [("Ab Parliament", "अब पार्लियामेंट", "Parliament", "y"),
                  ("committee boli:", "कमेटी बोली:", "committee", "y"),
                  ("kuch paisa", "कुछ पैसा", "paisa", "g"),
                  ("WAPAS do!", "वापस दो!", "WAPAS", "g")]),
    (1.10, 0.00, [("Aise aur", "ऐसे और", "", ""),
                  ("railway raaz...", "रेलवे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
