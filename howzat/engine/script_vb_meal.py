# "Ghar ka paratha... phir bhi KHAANE ke paise?" — Hinglish explainer script (Vande Bharat compulsory meal charge and the 6-day U-turn).
# Each line: (speed, pause_after_seconds, [(caption_roman, tts_devanagari, keyword, colour), ...])
# colour: 'y' yellow (default), 'g' green, 'r' red, '' no keyword
LINES = [
    (1.10, 0.30, [("Ghar ka paratha", "घर का पराठा", "paratha", "y"),
                  ("saath...", "साथ...", "", ""),
                  ("phir bhi ticket me", "फिर भी टिकट में", "ticket", "y"),
                  ("240 ka KHAANA!", "दो सौ चालीस का खाना!", "240", "r")]),
    (1.10, 0.30, [("39 Vande Bharat me", "उनतालीस वंदे भारत में", "Vande Bharat", "y"),
                  ("'No food' option", "नो फ़ूड ऑप्शन", "No food", "y"),
                  ("GAYAB.", "ग़ायब.", "GAYAB", "r")]),
    (1.10, 0.30, [("Railway bola:", "रेलवे बोला:", "Railway", "y"),
                  ("'na' wale baad me", "ना वाले बाद में", "baad me", "y"),
                  ("khaana maangte!", "खाना मांगते!", "khaana", "y")]),
    (1.10, 0.30, [("Log bhadke...", "लोग भड़के...", "bhadke", "r"),
                  ("6 din me", "छह दिन में", "6 din", "y"),
                  ("U-TURN!", "यू टर्न!", "U-TURN", "g")]),
    (1.10, 0.40, [("'No food' wapas,", "नो फ़ूड वापस,", "wapas", "g"),
                  ("paise bache!", "पैसे बचे!", "paise", "g")]),
    (1.10, 0.00, [("Aise aur", "ऐसे और", "", ""),
                  ("railway raaz...", "रेलवे राज़...", "raaz", "y"),
                  ("follow karo!", "फ़ॉलो करो!", "follow", "g")]),
]
