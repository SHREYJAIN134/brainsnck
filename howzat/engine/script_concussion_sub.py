# "Akash Deep bahar... jagah koi bhi kyun nahi?" — Hinglish explainer script (concussion substitute).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Helmet pe", "हेलमेट पे", "Helmet", "y"),
                  ("do baar ball...", "दो बार बॉल...", "do baar", "r"),
                  ("Akash Deep", "आकाश दीप", "Akash Deep", "y"),
                  ("BAHAR!", "बाहर!", "BAHAR!", "r")]),
    (1.10, 0.30, [("Uski jagah", "उसकी जगह", "jagah", "y"),
                  ("Prasidh...", "प्रसिद्ध...", "Prasidh...", "g"),
                  ("koi bhi", "कोई भी", "koi bhi", "y"),
                  ("kyun nahi?", "क्यों नहीं?", "kyun", "r")]),
    (1.10, 0.30, [("2025 me", "दो हज़ार पच्चीस में", "2025", "y"),
                  ("Dube ki jagah", "दुबे की जगह", "Dube", "y"),
                  ("bowler aaya...", "बॉलर आया...", "bowler", "r"),
                  ("3 wicket", "तीन विकेट", "3 wicket", "r"),
                  ("le gaya!", "ले गया!", "", "")]),
    (1.10, 0.30, [("Ab match se pehle", "अब मैच से पहले", "pehle", "y"),
                  ("5 backup", "पाँच बैकअप", "5 backup", "g"),
                  ("fix!", "फ़िक्स!", "fix!", "g")]),
    (1.10, 0.40, [("Pacer gira?", "पेसर गिरा?", "Pacer", "r"),
                  ("Toh pacer", "तो पेसर", "pacer", "g"),
                  ("hi aayega!", "ही आएगा!", "", "")]),
    (1.10, 0.00, [("Aise aur", "ऐसे और", "", ""),
                  ("raaz ke liye...", "राज़ के लिए...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
