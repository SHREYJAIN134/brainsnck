# "Haare nahi... phir bhi India ka NUKSAAN kaise?" — Hinglish explainer script (WTC points after the Christchurch draw).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("India 418", "इंडिया चार सौ अठारह", "418", "y"),
                  ("chase pe thi...", "चेज़ पे थी...", "chase", "g"),
                  ("aur BAARISH!", "और बारिश!", "BAARISH!", "r")]),
    (1.10, 0.30, [("Draw hua...", "ड्रॉ हुआ...", "Draw", "y"),
                  ("phir bhi WTC me", "फिर भी डब्ल्यू टी सी में", "WTC", "y"),
                  ("NUKSAAN kaise?", "नुकसान कैसे?", "NUKSAAN", "r")]),
    (1.10, 0.30, [("Jeet pe", "जीत पे", "Jeet", "g"),
                  ("12 points...", "बारह पॉइंट्स...", "12 points", "g"),
                  ("draw pe", "ड्रॉ पे", "draw", "y"),
                  ("sirf 4.", "सिर्फ़ चार.", "sirf 4", "r")]),
    (1.10, 0.30, [("Yaani draw", "यानी ड्रॉ", "draw", "y"),
                  ("sirf 33", "सिर्फ़ तैंतीस", "33", "r"),
                  ("PERCENT ka.", "परसेंट का.", "PERCENT", "r")]),
    (1.10, 0.40, [("India 50", "इंडिया पचास", "50", "g"),
                  ("pe thi...", "पे थी...", "", ""),
                  ("ab 49 se", "अब उनचास से", "49", "r"),
                  ("NEECHE!", "नीचे!", "NEECHE!", "r")]),
    (1.10, 0.00, [("Aise aur", "ऐसे और", "", ""),
                  ("raaz ke liye...", "राज़ के लिए...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
