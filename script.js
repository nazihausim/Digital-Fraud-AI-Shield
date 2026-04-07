// ===== PARTICLE SYSTEM =====
const container = document.getElementById('particles');
if(container){
    for(let i=0;i<30;i++){
        let p = document.createElement('div');
        p.className = 'particle';
        p.style.left = Math.random()*100 + 'vw';
        p.style.top = Math.random()*100 + 'vh';
        p.style.animationDuration = (5 + Math.random()*5) + 's';
        container.appendChild(p);
    }
}

// ===== ADVANCED KEYWORD DETECTOR (UPGRADED) =====
const scamKeywords = [
  { word: "otp", category: "Maklumat Sensitif", weight: 50, explain: "OTP tidak boleh dikongsi dengan sesiapa." },
  { word: "akaun dibekukan", category: "Ancaman", weight: 30, explain: "Scammer guna ancaman untuk panikkan mangsa." },
  { word: "klik pautan", category: "Link Berbahaya", weight: 25, explain: "Arahan klik pautan boleh membawa ke laman phishing." },
  { word: "pengesahan segera", category: "Urgency", weight: 20, explain: "Mesej mendesak untuk tindakan cepat." },
  { word: "tahniah anda menang", category: "Hadiah Palsu", weight: 20, explain: "Tawaran hadiah biasanya tidak sah." },
  { word: "kemas kini akaun", category: "Phishing", weight: 20, explain: "Cubaan mendapatkan akses akaun pengguna." },
  { word: "urus niaga mencurigakan", category: "Panik", weight: 20, explain: "Digunakan untuk menakutkan mangsa." },
  { word: "hadiah wang tunai", category: "Lure", weight: 20, explain: "Tawaran wang mudah adalah red flag." },
  { word: "promosi", category: "Info", weight: 5, explain: "Mesej promosi, risiko rendah." },
  { word: "lawati laman web", category: "Info", weight: 5, explain: "Mesej promosi, risiko rendah." },
  { word: "sahkan maklumat", category: "Phishing", weight: 20, explain: "Cubaan mendapatkan maklumat peribadi." },
  { word: "ganjaran", category: "Lure", weight: 15, explain: "Tawaran ganjaran sering digunakan scammer." },
  { word: "respon segera", category: "Urgency", weight: 20, explain: "Mesej mendesak tindakan segera." },
  { word: "segera", category: "Urgency", weight: 15, explain: "Elemen urgency mencurigakan." },
  { word: "akaun akan disekat", category: "Ancaman", weight: 30, explain: "Ancaman untuk menakutkan mangsa." },
  { word: "disekat", category: "Ancaman", weight: 20, explain: "Ancaman terhadap akaun pengguna." },
];

// ===== Flexible Keyword Detection =====
const hadiahKeywords = ["tahniah", "layak", "menerima", "hadiah", "menang"];

function splitText(text){
    return text.toLowerCase().match(/\b\w+\b/g) || []; 
}

function detectHadiah(text){
    const words = splitText(text);
    let score = 0;
    let detected = [];

    words.forEach(word => {
        if(hadiahKeywords.includes(word)){
            score += 8;  // naikkan point supaya SEDERHANA lebih jelas
            detected.push(word);
        }
    });

    return {score, detected};
}

// ===== KEYWORD SCAN FUNCTION =====
function scanMessage(text){
    const lowerText = text.toLowerCase();
    let detected = [];
    let score = 0;
    let reasons = [];

    // Literal keyword
    scamKeywords.forEach(item => {
        if(lowerText.includes(item.word)){
            detected.push(item.word);
            score += item.weight;
            reasons.push(`"${item.word}" → ${item.explain}`);
        }
    });

    // Flexible detection
    const hadiahResult = detectHadiah(text);
    if(hadiahResult.score > 0){
        score += hadiahResult.score;
        reasons.push(`"${hadiahResult.detected.join(", ")}" → mesej tawaran hadiah`);
    }

    // Regex pattern
    const pattern = /(tahniah|layak).*?(hadiah|menang)/i;
    if(pattern.test(text)){
        score += 10;  // naikkan supaya pattern bantu capai TINGGI
        reasons.push(`Pattern detected → mesej tawaran hadiah`);
    }

    return { score, reasons };
}

// ===== LINK DETECTION =====
function detectLink(message){
    let reasons=[], score=0;

    if(message.includes("http")){
        score+=20;
        reasons.push("Mengandungi pautan mencurigakan");
    }

    if(message.includes("bit.ly") || message.includes("tinyurl") || message.includes("t.co")){
        score+=25;
        reasons.push("Mengandungi short link");
    }

    if(message.includes(".xyz") || message.includes(".top") || message.includes(".click") || message.includes(".ru")){
        score+=30;  // lebih tinggi untuk domain pelik
        reasons.push("Domain mencurigakan");
    }

    let linkCount = (message.match(/http/g) || []).length;
    if(linkCount > 1){
        score+=15;
        reasons.push("Terlalu banyak pautan");
    }

    return {score, reasons};
}

// ===== GLOBAL STATS =====
let total=0, high=0;

// ===== MAIN SCAN FUNCTION =====
function scan(){
    let text=document.getElementById("message").value;
    if(!text) return;

    let result=document.getElementById("result");
    let bar=document.getElementById("bar");

    result.innerHTML="🔄 AI sedang scan...";
    bar.style.width="0%";

    let k = scanMessage(text);   // keyword detection
    let l = detectLink(text);    // link detection

    let score = k.score + l.score;

 // ===== SMART BOOST =====
if(score >= 40 && text.includes("http")){
    score += 15;
}
    if(score>100) score=100;

    // progress bar animation
    let progress=0;
    let interval=setInterval(()=>{
        progress+=5;
        if(progress>=score){
            progress=score;
            clearInterval(interval);
        }
        bar.style.width=progress+"%";
    },80);

    setTimeout(()=>{
        renderResult({
            score,
            reasons:[...k.reasons,...l.reasons]
        });

        total++;
        if(score>60) high++;

        if(document.getElementById("total")){
            document.getElementById("total").innerText=total;
        }

        if(document.getElementById("high")){
            document.getElementById("high").innerText=high;
        }

        if(document.getElementById("history")){
            document.getElementById("history").innerHTML += "<br>• "+text+" → "+Math.floor(score)+"%";
        }

        document.getElementById("message").value="";
    },1500);
}

// ===== RESULT RENDER =====
function renderResult(data){
    let { score, reasons } = data;

    if(!reasons || reasons.length===0){
        reasons=["Tiada elemen mencurigakan dikesan"];
    }

    let risk,color,icon,advice;

    if(score<=30){
        risk="RENDAH";
        color="#22c55e";
        icon="🟢";
        advice="Mesej ini nampak selamat tetapi kekal berhati-hati.";
    }
    else if(score<=60){
        risk="SEDERHANA";
        color="#f59e0b";
        icon="🟠";
        advice="Mesej mencurigakan. Elakkan klik pautan atau beri maklumat.";
    }
    else{
        risk="TINGGI";
        color="#ef4444";
        icon="🔴";
        advice="BAHAYA! Ini kemungkinan scam. Jangan klik atau respon.";
    }

    const reasonsHTML = reasons
        .map(r=>`<li class="reason-item">⚠️ ${r}</li>`)
        .join("");

    const progressBar = `
    <div class="progress-container">
        <div class="progress-bar" style="width:${score}%; background:${color}">
            ${Math.floor(score)}%
        </div>
    </div>`;

    const html = `
    <div class="result-card" style="border-left:6px solid ${color}">
        <h2 style="color:${color}">${icon} Risiko: ${risk}</h2>

        ${progressBar}

        <p><strong>Skor:</strong> ${Math.floor(score)}/100</p>

        <h3>🔍 Sebab:</h3>
        <ul class="reason-list">${reasonsHTML}</ul>

        <h3>💡 Cadangan:</h3>
        <p class="advice">${advice}</p>
    </div>`;

    document.getElementById("result").innerHTML=html;
}