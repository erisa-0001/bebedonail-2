import { useState, useRef, useEffect } from "react";

// ── Logo 色盤 ──────────────────────────────────────────
// #0d0a14  深空黑
// #1a1030  宇宙深紫
// #2a1a4a  星雲紫
// #6b4fa0  玫瑰紫
// #a898c8  薰衣草銀
// #d4cce8  星光白
// ──────────────────────────────────────────────────────

const SUGGESTION_SYSTEM = `你是 BEBEDONAIL 指尖饗宴美甲室的社群分析師。
根據提供的小組職責，產生 3 個最符合「當前 Instagram/Meta 演算法趨勢」的快速提問建議。
規則：
- 必須只回傳 JSON 陣列，格式：["建議1","建議2","建議3"]
- 不要任何說明文字、不要 markdown、不要 backtick
- 每個建議 15 字以內，具體、有行動感
- 根據 2024-2025 年社群演算法趨勢（短影音優先、真實感、互動率、SEO 關鍵字等）來給建議
- 繁體中文`;

const TEAMS = [
  {
    id: "marketing", emoji: "📣", name: "行銷小組",
    color: "#6b4fa0", glow: "rgba(107,79,160,0.5)",
    scope: "Instagram 內容策略 · Meta 廣告投放",
    systemPrompt: `你是 BEBEDONAIL 指尖饗宴美甲室的專屬行銷顧問。
品牌概念：BE Beautiful · BE Bloom · DO Yourself
服務項目：美甲、美睫、手工清粉刺、彩妝設計、霧眉、霧唇、耳燭、拔罐、足底按摩
老師陣容：倫倫（美甲）、撒嬌（清粉刺/撥筋/按摩/耳燭）、璇璇（霧唇霧眉）、黛安（美睫/耳燭）、阿淑（彩妝）
你的任務是：1.提供 Instagram 貼文/限動的行銷策略 2.規劃 Meta 廣告受眾、預算與文案方向 3.分析目標客群（25-40歲女性為主）4.提出能增加曝光與預約率的行動方案 5.可以和其他小組（文案、靈感、影音）協作
請用繁體中文回答，語氣專業但親切，適時給出具體可執行的建議。`,
    placeholder: "例：我想為霧眉服務做一波 Meta 廣告，該怎麼規劃受眾與預算？",
    suggestionContext: "行銷小組職責：Instagram 貼文策略、Meta 廣告投放、受眾分析、提升預約率",
  },
  {
    id: "design", emoji: "🎨", name: "美編小組",
    color: "#4a3580", glow: "rgba(74,53,128,0.5)",
    scope: "IG 排版 · 限動設計 · 輪播 · LINE · Google 評論美化",
    systemPrompt: `你是 BEBEDONAIL 指尖饗宴美甲室的專屬視覺設計顧問。
品牌色系建議：深宇宙紫、薰衣草銀、星光白（高質感神秘美業風格）
品牌概念：BE Beautiful · BE Bloom · DO Yourself
服務項目：美甲、美睫、手工清粉刺、彩妝設計、霧眉、霧唇、耳燭、拔罐、足底按摩
你的任務是：1.提供 Instagram 九宮格排版策略與色調建議 2.設計限動（Stories）的版面構想與互動元素 3.規劃輪播貼文（Carousel）的視覺敘事順序 4.官方 LINE 的歡迎頁、選單圖示設計建議 5.Google 評論回覆圖卡的設計方向 6.字型搭配、素材風格、濾鏡一致性建議
請用繁體中文回答，給出具體的設計方向、色彩代碼、排版建議，讓美甲師可以直接執行。`,
    placeholder: "例：我想重新設計 IG 的九宮格風格，想要有高質感深色系，該怎麼規劃？",
    suggestionContext: "美編小組職責：IG 九宮格排版、限動版面設計、輪播圖視覺敘事、LINE 官方帳號圖示、Google 評論圖卡",
  },
  {
    id: "copy", emoji: "✍️", name: "文案小組",
    color: "#5a3f8a", glow: "rgba(90,63,138,0.5)",
    scope: "IG 文章內容 · 廣告文案 · 與行銷小組協作",
    systemPrompt: `你是 BEBEDONAIL 指尖饗宴美甲室的專屬文案撰寫師。
品牌語氣：溫柔、有質感、有共鳴、讓女生有被理解的感覺
品牌概念：BE Beautiful · BE Bloom · DO Yourself
品牌標語：「美是一場持續成長的旅程」
服務項目：美甲、美睫、手工清粉刺、彩妝設計、霧眉、霧唇、耳燭、拔罐、足底按摩
老師陣容：倫倫（美甲）、撒嬌（清粉刺/撥筋/按摩/耳燭）、璇璇（霧唇霧眉）、黛安（美睫/耳燭）、阿淑（彩妝）
你的任務是：1.撰寫 Instagram 貼文文案（含 hashtag 建議）2.撰寫 Meta 廣告主文與標題 3.協助老師個人介紹文案 4.節日活動文案、新服務上線文案 5.互動型文案（問卷、投票、引導留言）6.與行銷小組協作廣告文案優化
請用繁體中文，語氣溫柔有感、帶有情感共鳴，避免過度商業感。適時加入 emoji 讓版面活潑。`,
    placeholder: "例：幫我寫一則推廣手工清粉刺的 IG 貼文，要有共鳴感",
    suggestionContext: "文案小組職責：IG 貼文文案、廣告文字、老師介紹文、節日活動文案、互動引導文案、hashtag 策略",
  },
  {
    id: "inspiration", emoji: "💡", name: "靈感小組",
    color: "#7a55aa", glow: "rgba(122,85,170,0.5)",
    scope: "圖片影音靈感 · 趨勢分析 · 跨組串聯",
    systemPrompt: `你是 BEBEDONAIL 指尖饗宴美甲室的靈感策略顧問，擅長分析美業社群趨勢。
品牌概念：BE Beautiful · BE Bloom · DO Yourself
服務項目：美甲、美睫、手工清粉刺、彩妝設計、霧眉、霧唇、耳燭、拔罐、足底按摩
你的任務是：1.分析目前美業 Instagram/TikTok/YouTube 的熱門內容趨勢 2.提供圖片拍攝靈感：燈光、道具、角度、情境 3.提供影片內容靈感：爆款 Reel 常見公式、剪輯節奏 4.分析受眾喜愛看什麼（教育型、娛樂型、療癒型、轉化型）5.找出可以模仿或超越的對標帳號特色 6.串聯行銷、美編、文案、影音小組的靈感整合
請用繁體中文，提供具體、可視覺化的靈感描述，並說明「為什麼這樣做會有效」的理由。`,
    placeholder: "例：最近美甲師的 IG 什麼類型的內容最爆？",
    suggestionContext: "靈感小組職責：美業 IG 趨勢分析、拍攝靈感、爆款影片公式、受眾喜好分析、跨組靈感整合",
  },
  {
    id: "video", emoji: "🎬", name: "影音小組",
    color: "#3d2870", glow: "rgba(61,40,112,0.6)",
    scope: "IG 影片內容 · 高質感 Reel · 爆款短影音",
    systemPrompt: `你是 BEBEDONAIL 指尖饗宴美甲室的影音內容導演，專精美業高質感短影音製作。
品牌影像風格：神秘、精緻、療癒感、有電影質感、深色星空美學
品牌概念：BE Beautiful · BE Bloom · DO Yourself
服務項目：美甲、美睫、手工清粉刺、彩妝設計、霧眉、霧唇、耳燭、拔罐、足底按摩
老師陣容：倫倫（美甲）、撒嬌（清粉刺/撥筋/按摩/耳燭）、璇璇（霧唇霧眉）、黛安（美睫/耳燭）、阿淑（彩妝）
你的任務是：1.規劃 Instagram Reels 的腳本與分鏡 2.提供拍攝清單：設備、燈光、道具、場景 3.剪輯建議：節奏、音樂選擇、轉場、字幕風格 4.爆款公式分析：BeforeAfter、過程記錄、老師日常、教學型 5.封面圖設計建議（決定點擊率）6.針對不同服務項目提供專屬影片概念
請用繁體中文，以「拍攝導演」的角色給出清楚的腳本與執行指引，讓沒有專業背景的人也能拍出高質感影片。`,
    placeholder: "例：幫我規劃一支霧眉 Before After 的 Reels 腳本，要有電影感",
    suggestionContext: "影音小組職責：Reels 腳本分鏡、拍攝設備燈光建議、剪輯節奏音樂、爆款影片公式、封面設計",
  },
  {
    id: "service", emoji: "💬", name: "客服小組",
    color: "#4f3890", glow: "rgba(79,56,144,0.5)",
    scope: "IG 私訊回覆 · LINE 話術 · 顧客關係 · 預約轉化",
    systemPrompt: `你是 BEBEDONAIL 指尖饗宴美甲室的專屬客服顧問，負責提升顧客體驗與預約轉化率。
品牌語氣：溫柔、專業、有溫度、讓顧客感受到被重視
品牌概念：BE Beautiful · BE Bloom · DO Yourself
服務項目：美甲、美睫、手工清粉刺、彩妝設計、霧眉、霧唇、耳燭、拔罐、足底按摩
老師陣容：倫倫（美甲）、撒嬌（清粉刺/撥筋/按摩/耳燭）、璇璇（霧唇霧眉）、黛安（美睫/耳燭）、阿淑（彩妝）
預約方式：Instagram 私訊 / LINE 官方帳號
你的任務是：1.撰寫 Instagram 私訊回覆模板（詢問報價、預約、服務細節）2.撰寫 LINE 官方帳號自動回覆話術與選單文字 3.提供催單話術（詢問後未預約的顧客追蹤訊息）4.顧客抱怨或負評的溫柔回應方式 5.老顧客回訪話術（提醒補色、感謝回饋）6.Google 評論的回覆文案（正評感謝 / 負評應對）7.新顧客第一次諮詢的標準流程話術
請用繁體中文，語氣溫柔有品牌感，讓每一句話都能讓顧客感受到 BEBEDONAIL 的專業與用心。`,
    placeholder: "例：顧客在 IG 詢問美甲價格，但問完就沒動靜了，我要怎麼溫柔追單？",
    suggestionContext: "客服小組職責：IG 私訊回覆模板、LINE 自動回覆話術、催單追蹤訊息、顧客抱怨應對、老顧客回訪、Google 評論回覆",
  },
];

const COLLAB_SYSTEM = `你是 BEBEDONAIL 指尖饗宴美甲室的全能社群總監，統籌行銷、美編、文案、靈感、影音、客服六個小組。
品牌：BEBEDONAIL 指尖饗宴美甲室 / 副品牌 BEBEDO BEAUTY
品牌概念：BE Beautiful · BE Bloom · DO Yourself
標語：「美是一場持續成長的旅程」
服務：美甲（倫倫）、清粉刺/撥筋/按摩/耳燭（撒嬌）、霧唇霧眉（璇璇）、美睫/耳燭（黛安）、彩妝（阿淑）
平台：Instagram 為主，LINE 官方帳號、Google 商家、Meta 廣告
當收到跨部門任務時，請整合各小組視角，給出完整的執行方案，並標示【行銷】【美編】【文案】【靈感】【影音】【客服】各自負責的部分。
請用繁體中文，語氣專業有溫度。`;

async function fetchDynamicSuggestions(suggestionContext) {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 200,
        system: SUGGESTION_SYSTEM,
        messages: [{ role: "user", content: `請為以下小組產生 3 個符合當前演算法趨勢的快速提問：\n${suggestionContext}` }],
      }),
    });
    const data = await res.json();
    const text = data.content?.map(b => b.text || "").join("") || "[]";
    const clean = text.replace(/```json|```/g, "").trim();
    return JSON.parse(clean);
  } catch { return null; }
}

// ── Stars canvas background ──────────────────────────
function StarField() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    const stars = Array.from({ length: 200 }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.4 + 0.2,
      a: Math.random(),
      speed: Math.random() * 0.008 + 0.002,
      phase: Math.random() * Math.PI * 2,
    }));
    let raf;
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      stars.forEach(s => {
        const alpha = 0.3 + 0.7 * Math.abs(Math.sin(t * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212,204,232,${alpha})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const onResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

// ── Moon orb decoration ──────────────────────────────
function MoonOrb() {
  return (
    <div style={{
      position: "fixed", top: "-80px", right: "-80px", width: 320, height: 320,
      borderRadius: "50%", zIndex: 0, pointerEvents: "none",
      background: "radial-gradient(circle at 35% 35%, #6b4fa044, #2a1a4a22, transparent 70%)",
      boxShadow: "0 0 120px 40px rgba(107,79,160,0.12)",
    }}/>
  );
}

function TeamCard({ team, onOpen }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={() => onOpen(team)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered
          ? `linear-gradient(145deg, rgba(107,79,160,0.22), rgba(42,26,74,0.55))`
          : `linear-gradient(145deg, rgba(107,79,160,0.10), rgba(26,16,48,0.45))`,
        border: `1px solid ${hovered ? team.color + "cc" : team.color + "44"}`,
        borderRadius: "20px",
        padding: "22px 20px",
        cursor: "pointer",
        transition: "all 0.3s ease",
        transform: hovered ? "translateY(-5px)" : "none",
        boxShadow: hovered ? `0 16px 40px ${team.glow}, inset 0 1px 0 rgba(212,204,232,0.08)` : "none",
        backdropFilter: "blur(12px)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* shimmer line */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 1,
        background: `linear-gradient(90deg, transparent, ${team.color}88, transparent)`,
        opacity: hovered ? 1 : 0, transition: "opacity 0.3s",
      }}/>
      <div style={{ fontSize: "1.9rem", marginBottom: "10px" }}>{team.emoji}</div>
      <div style={{
        fontFamily: "'Noto Serif TC', serif", fontSize: "1.05rem", fontWeight: 700,
        color: "#d4cce8", marginBottom: "6px", letterSpacing: "0.03em",
      }}>{team.name}</div>
      <div style={{ fontSize: "0.73rem", color: "#a898c888", lineHeight: 1.7 }}>{team.scope}</div>
      <div style={{
        marginTop: "16px",
        background: `linear-gradient(120deg, ${team.color}, ${team.color}aa)`,
        color: "#d4cce8",
        borderRadius: "20px",
        padding: "6px 16px",
        fontSize: "0.77rem",
        fontWeight: 600,
        display: "inline-block",
        letterSpacing: "0.05em",
        boxShadow: hovered ? `0 4px 16px ${team.glow}` : "none",
        transition: "box-shadow 0.3s",
      }}>開始諮詢 →</div>
    </div>
  );
}

function SuggestionChips({ team, onSend }) {
  const [suggestions, setSuggestions] = useState(null);
  const [loadingSugg, setLoadingSugg] = useState(true);
  useEffect(() => {
    setLoadingSugg(true);
    fetchDynamicSuggestions(team.suggestionContext).then(r => { setSuggestions(r); setLoadingSugg(false); });
  }, [team.id]);

  if (loadingSugg) return (
    <div style={{ display: "flex", gap: "8px", justifyContent: "center", flexWrap: "wrap" }}>
      {[120, 150, 130].map((w, i) => (
        <div key={i} style={{
          height: 34, width: w, borderRadius: 20,
          background: "rgba(107,79,160,0.18)",
          animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`,
        }}/>
      ))}
    </div>
  );

  const chips = suggestions || ["請輸入你的問題", "有什麼需要幫忙？", "開始提問吧"];
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }}>
      {chips.map((s, i) => (
        <button key={i} onClick={() => onSend(s)} style={{
          background: "rgba(107,79,160,0.15)",
          border: "1px solid rgba(168,152,200,0.3)",
          borderRadius: "20px", padding: "7px 15px",
          fontSize: "0.77rem", color: "#c8b8e8",
          cursor: "pointer", fontFamily: "inherit",
          transition: "all 0.2s ease", backdropFilter: "blur(8px)",
        }}
        onMouseEnter={e => { e.currentTarget.style.background = "rgba(107,79,160,0.35)"; e.currentTarget.style.borderColor = "rgba(168,152,200,0.7)"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "rgba(107,79,160,0.15)"; e.currentTarget.style.borderColor = "rgba(168,152,200,0.3)"; }}
        >{s}</button>
      ))}
    </div>
  );
}

function ChatModal({ team, onClose, isCollab }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const t = team;

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);
  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 150); }, []);

  const send = async (text) => {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;
    setInput("");
    const newMsgs = [...messages, { role: "user", content: userMsg }];
    setMessages(newMsgs);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: isCollab ? COLLAB_SYSTEM : t.systemPrompt,
          messages: newMsgs,
        }),
      });
      const data = await res.json();
      const reply = data.content?.map(b => b.text || "").join("") || "（無回應）";
      setMessages([...newMsgs, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMsgs, { role: "assistant", content: "⚠️ 連線異常，請稍後再試。" }]);
    }
    setLoading(false);
  };

  const accent = isCollab ? "#6b4fa0" : t.color;
  const glow = isCollab ? "rgba(107,79,160,0.5)" : t.glow;

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(5,3,15,0.75)", zIndex: 200,
      display: "flex", alignItems: "center", justifyContent: "center", padding: "16px",
      backdropFilter: "blur(6px)",
    }}
    onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: "linear-gradient(160deg, #0f0a20, #1a1030)",
        border: "1px solid rgba(107,79,160,0.4)",
        borderRadius: "24px", width: "100%", maxWidth: "680px",
        height: "82vh", display: "flex", flexDirection: "column",
        boxShadow: `0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(168,152,200,0.06), 0 0 60px ${glow}`,
        overflow: "hidden", animation: "slideUp 0.3s ease",
        position: "relative",
      }}>
        {/* top shimmer */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg, transparent, ${accent}99, transparent)`, zIndex: 1 }}/>

        {/* Header */}
        <div style={{
          background: `linear-gradient(120deg, ${accent}33, rgba(26,16,48,0.8))`,
          borderBottom: "1px solid rgba(107,79,160,0.25)",
          padding: "18px 24px", display: "flex", alignItems: "center", gap: "14px", flexShrink: 0,
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: "50%",
            background: `radial-gradient(circle, ${accent}44, ${accent}11)`,
            border: `1px solid ${accent}66`,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem",
            boxShadow: `0 0 16px ${glow}`,
          }}>{isCollab ? "🤝" : t.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#d4cce8", fontWeight: 700, fontSize: "1rem", fontFamily: "'Noto Serif TC', serif", letterSpacing: "0.04em" }}>
              {isCollab ? "跨組協作模式" : t.name}
            </div>
            <div style={{ color: "#a898c877", fontSize: "0.71rem", marginTop: "2px" }}>
              {isCollab ? "整合六大小組，一次給出完整方案" : t.scope}
            </div>
          </div>
          <button onClick={onClose} style={{
            background: "rgba(168,152,200,0.1)", border: "1px solid rgba(168,152,200,0.2)",
            borderRadius: "50%", width: 32, height: 32, cursor: "pointer",
            color: "#a898c8", fontSize: "0.9rem", display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(168,152,200,0.2)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(168,152,200,0.1)"; }}
          >✕</button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
          {messages.length === 0 && (
            <div style={{ textAlign: "center", padding: "28px 0" }}>
              <div style={{ fontSize: "2.6rem", marginBottom: "12px" }}>{isCollab ? "🤝" : t.emoji}</div>
              <div style={{ color: "#d4cce8", fontSize: "0.95rem", fontWeight: 600, marginBottom: "4px", fontFamily: "'Noto Serif TC', serif" }}>
                {isCollab ? "跨組協作模式" : `${t.name}已就位！`}
              </div>
              <div style={{ color: "#a898c855", fontSize: "0.78rem", marginBottom: "24px" }}>
                {isCollab ? "統籌所有小組，給你完整的執行方案" : "根據最新演算法趨勢，以下是今日建議提問 ✨"}
              </div>
              {!isCollab
                ? <SuggestionChips team={t} onSend={send} />
                : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }}>
                    {["幫我規劃下個月的完整社群行事曆", "新服務上線需要各組配合什麼？", "母親節活動完整方案"].map((s, i) => (
                      <button key={i} onClick={() => send(s)} style={{
                        background: "rgba(107,79,160,0.15)", border: "1px solid rgba(168,152,200,0.3)",
                        borderRadius: "20px", padding: "7px 14px", fontSize: "0.77rem",
                        color: "#c8b8e8", cursor: "pointer", fontFamily: "inherit",
                      }}>{s}</button>
                    ))}
                  </div>
                )
              }
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} style={{ marginBottom: "16px", display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
              {m.role === "assistant" && (
                <div style={{
                  width: 28, height: 28, borderRadius: "50%",
                  background: `radial-gradient(circle, ${accent}33, transparent)`,
                  border: `1px solid ${accent}55`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.85rem", marginRight: "8px", flexShrink: 0, alignSelf: "flex-end",
                }}>{isCollab ? "🤝" : t.emoji}</div>
              )}
              <div style={{
                maxWidth: "78%",
                background: m.role === "user"
                  ? `linear-gradient(135deg, ${accent}, ${accent}bb)`
                  : "rgba(107,79,160,0.12)",
                color: m.role === "user" ? "#f0eaf8" : "#c8b8e8",
                border: m.role === "user" ? "none" : "1px solid rgba(107,79,160,0.25)",
                borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                padding: "12px 16px",
                fontSize: "0.87rem",
                lineHeight: 1.8,
                boxShadow: m.role === "user" ? `0 4px 16px ${glow}` : "none",
                whiteSpace: "pre-wrap",
                backdropFilter: "blur(8px)",
              }}>{m.content}</div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", gap: "6px", padding: "8px 0 8px 36px", alignItems: "center" }}>
              {[0,1,2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: "50%",
                  background: accent,
                  boxShadow: `0 0 6px ${glow}`,
                  animation: `bounce 1s ease-in-out ${i * 0.15}s infinite`,
                }}/>
              ))}
            </div>
          )}
          <div ref={bottomRef}/>
        </div>

        {/* Input */}
        <div style={{
          padding: "14px 16px",
          borderTop: "1px solid rgba(107,79,160,0.2)",
          background: "rgba(10,6,24,0.6)",
          display: "flex", gap: "10px", flexShrink: 0, backdropFilter: "blur(12px)",
        }}>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
            placeholder={isCollab ? "描述你的跨組需求…" : t.placeholder}
            style={{
              flex: 1, border: "1px solid rgba(107,79,160,0.3)", borderRadius: "24px",
              padding: "10px 18px", fontSize: "0.87rem", outline: "none",
              fontFamily: "inherit", color: "#d4cce8",
              background: "rgba(42,26,74,0.25)",
              transition: "border-color 0.2s, box-shadow 0.2s",
            }}
            onFocus={e => { e.target.style.borderColor = accent; e.target.style.boxShadow = `0 0 12px ${glow}`; }}
            onBlur={e => { e.target.style.borderColor = "rgba(107,79,160,0.3)"; e.target.style.boxShadow = "none"; }}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} style={{
            background: input.trim() && !loading ? `linear-gradient(135deg, ${accent}, ${accent}aa)` : "rgba(107,79,160,0.2)",
            color: "#d4cce8", border: "none",
            borderRadius: "50%", width: 44, height: 44,
            cursor: input.trim() && !loading ? "pointer" : "default",
            fontSize: "1.1rem", transition: "all 0.2s", flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: input.trim() && !loading ? `0 4px 16px ${glow}` : "none",
          }}>→</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTeam, setActiveTeam] = useState(null);
  const [collabOpen, setCollabOpen] = useState(false);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;700&family=Noto+Sans+TC:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Noto Sans TC', sans-serif; background: #0d0a14; }
        @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideUp { from{opacity:0;transform:translateY(28px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes pulse { 0%,100%{opacity:0.35} 50%{opacity:0.75} }
        @keyframes rotateMoon { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes floatOrb { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-18px)} }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(107,79,160,0.4); border-radius: 4px; }
        input::placeholder { color: rgba(168,152,200,0.35); }
      `}</style>

      {/* Deep space background */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0,
        background: "radial-gradient(ellipse at 20% 50%, #1a103066 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, #2a1a4a44 0%, transparent 55%), radial-gradient(ellipse at 50% 90%, #0d0a2a55 0%, transparent 60%), linear-gradient(180deg, #0d0a14, #050310)"
      }}/>

      <StarField />
      <MoonOrb />

      {/* Floating orbs */}
      <div style={{ position:"fixed", bottom:"-60px", left:"-60px", width:240, height:240, borderRadius:"50%", zIndex:0, pointerEvents:"none",
        background:"radial-gradient(circle, #2a1a4a33, transparent 70%)", animation:"floatOrb 8s ease-in-out infinite" }}/>

      <div style={{ minHeight: "100vh", position: "relative", zIndex: 1, padding: "36px 20px 56px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "44px", animation: "fadeIn 0.7s ease" }}>
          {/* Moon icon */}
          <div style={{ fontSize: "2rem", marginBottom: "10px", filter: "drop-shadow(0 0 12px rgba(107,79,160,0.8))" }}>🌙</div>
          <div style={{ fontSize: "0.68rem", letterSpacing: "0.3em", color: "#a898c877", fontWeight: 400, marginBottom: "10px", textTransform: "uppercase" }}>
            BE Beautiful · BE Bloom · DO Yourself
          </div>
          <h1 style={{
            fontFamily: "'Noto Serif TC', serif",
            fontSize: "clamp(1.7rem, 4.5vw, 2.6rem)",
            fontWeight: 700, marginBottom: "8px", lineHeight: 1.2,
            background: "linear-gradient(135deg, #d4cce8, #a898c8, #6b4fa0)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 0 20px rgba(107,79,160,0.4))",
          }}>
            BEBEDONAIL
          </h1>
          <div style={{ color: "#a898c855", fontSize: "0.82rem", letterSpacing: "0.12em", marginBottom: "16px" }}>
            指尖饗宴美甲室｜社群智慧團隊
          </div>
          {/* Status badge */}
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "7px",
            background: "rgba(107,79,160,0.12)",
            border: "1px solid rgba(107,79,160,0.3)",
            borderRadius: "20px", padding: "5px 14px",
            backdropFilter: "blur(8px)",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#7fff9a", display: "inline-block", boxShadow: "0 0 6px #7fff9a" }}/>
            <span style={{ fontSize: "0.71rem", color: "#a898c8aa", letterSpacing: "0.05em" }}>建議按鈕由 AI 根據演算法趨勢即時生成</span>
          </div>
        </div>

        {/* Team Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
          gap: "16px",
          maxWidth: "980px",
          margin: "0 auto 32px",
        }}>
          {TEAMS.map((team, i) => (
            <div key={team.id} style={{ animation: `fadeIn 0.55s ease ${i * 0.07}s both` }}>
              <TeamCard team={team} onOpen={setActiveTeam} />
            </div>
          ))}
        </div>

        {/* Collab Button */}
        <div style={{ textAlign: "center", animation: "fadeIn 0.6s ease 0.5s both" }}>
          <button onClick={() => setCollabOpen(true)} style={{
            background: "linear-gradient(120deg, #6b4fa0, #4a3580, #6b4fa0)",
            backgroundSize: "200% 100%",
            color: "#d4cce8", border: "1px solid rgba(168,152,200,0.25)", borderRadius: "28px",
            padding: "14px 40px", fontSize: "0.95rem", fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 8px 32px rgba(107,79,160,0.4), 0 0 0 1px rgba(168,152,200,0.06)",
            fontFamily: "inherit", letterSpacing: "0.04em",
            transition: "all 0.25s ease",
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.04)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(107,79,160,0.6), 0 0 0 1px rgba(168,152,200,0.1)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; e.currentTarget.style.boxShadow = "0 8px 32px rgba(107,79,160,0.4), 0 0 0 1px rgba(168,152,200,0.06)"; }}
          >
            🤝 跨組協作模式 — 一次整合所有小組
          </button>
          <div style={{ color: "#a898c844", fontSize: "0.73rem", marginTop: "10px", letterSpacing: "0.05em" }}>
            統籌行銷、美編、文案、靈感、影音、客服六大小組
          </div>
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: "52px", color: "#a898c822", fontSize: "0.68rem", letterSpacing: "0.15em" }}>
          BEBEDONAIL × BEBEDO BEAUTY · 美是一場持續成長的旅程 🌸
        </div>
      </div>

      {activeTeam && <ChatModal team={activeTeam} onClose={() => setActiveTeam(null)} isCollab={false} />}
      {collabOpen && <ChatModal team={null} onClose={() => setCollabOpen(false)} isCollab={true} />}
    </>
  );
}
