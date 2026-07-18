/** Course content — 4 stages of đánh vần. */
window.COURSE = {
  alphabet: [
    "a","ă","â","b","c","d","đ","e","ê","g","h","i","k","l","m","n",
    "o","ô","ơ","p","q","r","s","t","u","ư","v","x","y"
  ],
  /** Quick picks always available on the canvas tray */
  phuAmList: [
    "b","c","ch","d","đ","g","gh","gi","h","k","kh","l","m","n",
    "ng","ngh","nh","p","ph","qu","r","s","t","th","tr","v","x"
  ],
  vanList: [
    "a","ai","ao","au","ay","ă","â","an","ang","anh","e","ê","eo","êu",
    "i","ia","iê","iêu","im","in","inh","o","oa","oe","oi","ôi","ơi",
    "om","on","ong","ơ","u","ua","ui","uôi","uy","uyên","ư","ưa","ươi","ương",
    "oanh","oăng","iêng","ăng","ấc","ấng","ên","ênh","ung"
  ],
  stages: [
    {
      id: 1,
      name: "Phụ âm ghép",
      short: "1",
      bank: ["ch", "nh", "th", "ph", "ng", "ngh", "tr", "kh"],
      lessons: [
        {
          id: "nha",
          title: "nhà",
          gloss: "ngôi nhà, nơi ở",
          example: "Nhà có mẹ và bố.",
          photoQuery: "ngôi nhà",
          steps: [
            { spawn: ["n", "h"], cue: "Gom n + h → nh (nhờ)", roleHint: "phuam", expectGroup: "nh" },
            { spawn: ["à"], cue: "Thêm à → đọc nhà", roleHint: "van" }
          ]
        },
        {
          id: "cha",
          title: "cha",
          gloss: "bố, ba",
          example: "Cha đi làm.",
          photoQuery: "người cha",
          steps: [
            { spawn: ["c", "h"], cue: "Gom c + h → ch (chờ)", roleHint: "phuam", expectGroup: "ch" },
            { spawn: ["a"], cue: "Thêm a → đọc cha", roleHint: "van" }
          ]
        },
        {
          id: "tho",
          title: "thỏ",
          gloss: "con thỏ",
          example: "Thỏ ăn cỏ.",
          photoQuery: "con thỏ",
          steps: [
            { spawn: ["t", "h"], cue: "Gom t + h → th (thờ)", roleHint: "phuam", expectGroup: "th" },
            { spawn: ["ỏ"], cue: "Thêm ỏ → đọc thỏ", roleHint: "van" }
          ]
        },
        {
          id: "pho",
          title: "phở",
          gloss: "món phở",
          example: "Mẹ nấu phở.",
          photoQuery: "tô phở",
          steps: [
            { spawn: ["p", "h"], cue: "Gom p + h → ph (phờ)", roleHint: "phuam", expectGroup: "ph" },
            { spawn: ["ở"], cue: "Thêm ở → đọc phở", roleHint: "van" }
          ]
        },
        {
          id: "nghe",
          title: "nghe",
          gloss: "lắng nghe",
          example: "Con nghe mẹ nói.",
          photoQuery: "lắng nghe",
          steps: [
            { spawn: ["n", "g", "h"], cue: "Gom n + g + h → ngh (nghờ)", roleHint: "phuam", expectGroup: "ngh" },
            { spawn: ["e"], cue: "Thêm e → đọc nghe", roleHint: "van" }
          ]
        },
        {
          id: "tre",
          title: "tre",
          gloss: "cây tre",
          example: "Rừng tre xanh.",
          photoQuery: "cây tre",
          steps: [
            { spawn: ["t", "r"], cue: "Gom t + r → tr (trờ)", roleHint: "phuam", expectGroup: "tr" },
            { spawn: ["e"], cue: "Thêm e → đọc tre", roleHint: "van" }
          ]
        }
      ]
    },
    {
      id: 2,
      name: "Vần",
      short: "2",
      bank: ["ương", "uyên", "oanh", "iêu", "oăng", "an", "ang", "anh"],
      lessons: [
        {
          id: "uong",
          title: "ương",
          gloss: "vần ương (một khối)",
          example: "Học vần ương.",
          photoQuery: "hoa phượng",
          steps: [
            { spawn: ["ương"], cue: "Vần ương là một khối — tô màu Vần", roleHint: "van", reset: true }
          ]
        },
        {
          id: "uyen",
          title: "uyên",
          gloss: "vần uyên (một khối)",
          example: "Học vần uyên.",
          photoQuery: "thuyền ngoài biển",
          steps: [
            { spawn: ["uyên"], cue: "Vần uyên là một khối — tô màu Vần", roleHint: "van", reset: true }
          ]
        },
        {
          id: "ieu",
          title: "iêu",
          gloss: "vần iêu",
          example: "Học vần iêu.",
          photoQuery: "chiều tà",
          steps: [
            { spawn: ["iêu"], cue: "Vần iêu là một khối", roleHint: "van", reset: true }
          ]
        },
        {
          id: "nguyen-rim",
          title: "ng + uyên",
          gloss: "ghép phụ âm + vần (chưa gắn thanh)",
          example: "Chuẩn bị đọc nguyễn.",
          photoQuery: "họ Nguyễn",
          steps: [
            { spawn: ["ng"], cue: "Lấy ng (ngờ) — tô Phụ âm", roleHint: "phuam", reset: true },
            { spawn: ["uyên"], cue: "Thêm vần uyên — tô Vần, rồi Gom", roleHint: "van" }
          ]
        },
        {
          id: "an",
          title: "an",
          gloss: "vần an (dễ)",
          example: "Bạn ăn cơm.",
          photoQuery: "bạn bè",
          steps: [
            { spawn: ["an"], cue: "Vần an — một khối", roleHint: "van", reset: true }
          ]
        }
      ]
    },
    {
      id: 3,
      name: "Ráp âm",
      short: "3",
      bank: ["ch", "nh", "th", "ph", "ng", "ngh", "tr", "kh", "ương", "uyên", "iêu", "iêng"],
      lessons: [
        {
          id: "thuyen",
          title: "thuyền",
          gloss: "thuyền trên sông/biển",
          example: "Thuyền cập bến.",
          photoQuery: "thuyền buồm",
          steps: [
            {
              spawn: ["u", "y", "ê", "n"],
              cue: "Gom u y ê n → uyên",
              roleHint: "van",
              expectGroup: "uyên",
              reset: true
            },
            { spawn: ["th"], cue: "Thêm th (thờ) → Gom thành thuyên", roleHint: "phuam" },
            {
              spawn: [],
              cue: "Gắn thanh huyền → thuyền (thờ – uyên – thuyên – huyền – thuyền)",
              tone: "huyen",
              roleHint: "thanh"
            }
          ]
        },
        {
          id: "nghieng",
          title: "nghiêng",
          gloss: "nghiêng sang một bên",
          example: "Cây nghiêng vì gió.",
          photoQuery: "nghiêng người",
          steps: [
            {
              spawn: ["i", "ê", "n", "g"],
              cue: "Gom i ê n g → iêng",
              roleHint: "van",
              expectGroup: "iêng",
              reset: true
            },
            { spawn: ["ngh"], cue: "Thêm ngh (nghờ) → Gom thành nghiêng", roleHint: "phuam" }
          ]
        },
        {
          id: "phuong",
          title: "phượng",
          gloss: "hoa phượng / phượng hoàng",
          example: "Hoa phượng nở đỏ.",
          photoQuery: "hoa phượng vĩ",
          steps: [
            { spawn: ["ương"], cue: "Vần ương — một khối", roleHint: "van", reset: true },
            { spawn: ["ph"], cue: "Thêm ph → Gom thành phương", roleHint: "phuam" },
            {
              spawn: [],
              cue: "Gắn thanh nặng → phượng",
              tone: "nang",
              roleHint: "thanh"
            }
          ]
        },
        {
          id: "nguyen",
          title: "nguyễn",
          gloss: "họ Nguyễn",
          example: "Bạn tên Nguyễn.",
          photoQuery: "họ Nguyễn Việt Nam",
          steps: [
            { spawn: ["uyên"], cue: "Vần uyên", roleHint: "van", reset: true },
            { spawn: ["ng"], cue: "Thêm ng → Gom thành nguyên", roleHint: "phuam" },
            {
              spawn: [],
              cue: "Gắn thanh ngã → nguyễn",
              tone: "nga",
              roleHint: "thanh"
            }
          ]
        }
      ]
    },
    {
      id: 4,
      name: "Đọc trơn",
      short: "4",
      bank: [],
      lessons: [
        {
          id: "sight-thuyen",
          title: "thuyền",
          gloss: "đọc trơn — thấy là đọc",
          example: "Con nhìn thấy thuyền.",
          photoQuery: "thuyền",
          steps: [
            {
              spawn: ["thuyền"],
              cue: "Đọc trơn: thuyền. (Tách nếu cần ôn lại)",
              reset: true,
              wordStart: true
            }
          ]
        },
        {
          id: "sight-phuong",
          title: "phượng",
          gloss: "đọc trơn",
          example: "Hoa phượng đỏ.",
          photoQuery: "hoa phượng",
          steps: [
            {
              spawn: ["phượng"],
              cue: "Đọc trơn: phượng",
              reset: true,
              wordStart: true
            }
          ]
        },
        {
          id: "sentence-me",
          title: "Mẹ đọc sách.",
          gloss: "câu ngắn — đọc từng từ",
          example: "Mẹ đọc sách cho con.",
          photoQuery: "mẹ đọc sách cho con",
          steps: [
            {
              spawn: ["Mẹ", "đọc", "sách."],
              cue: "Đọc trơn cả câu trái → phải",
              reset: true,
              sentence: true
            }
          ]
        },
        {
          id: "sentence-thuyen",
          title: "Con nhìn thuyền.",
          gloss: "câu ngắn",
          example: "Con nhìn thuyền ngoài sông.",
          photoQuery: "trẻ em nhìn thuyền",
          steps: [
            {
              spawn: ["Con", "nhìn", "thuyền."],
              cue: "Đọc trơn cả câu",
              reset: true,
              sentence: true
            }
          ]
        }
      ]
    }
  ]
};
