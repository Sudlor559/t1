// ==========================================
// 1. CENTRALIZED STATE (ถังเก็บข้อมูลส่วนกลาง)
// ==========================================
const globalState = {
    currentStep: 1,      // หน้าปัจจุบัน (1 หรือ 2)
    storyText: '',       // ข้อความเนื้อเรื่องที่ยูสเซอร์กรอก
    genre: '',           // สไตล์เรื่องที่เลือก
    maxScenes: 5,        // จำนวนฉากสูงสุดที่คัดเลือก
    analyzedScenes: []   // อาร์เรย์เก็บผลลัพธ์ฉากที่ AI จำลองออกมา
};

// ==========================================
// 2. ROUTING ENGINE (ระบบสลับหน้าจอผ่านคลาส CSS)
// ==========================================
function navigateTo(stepNumber) {
    globalState.currentStep = stepNumber;

    // เลือก Elements ของหน้าต่างสเต็ป
    const s1Section = document.getElementById('step1-section');
    const s2Section = document.getElementById('step2-section');
    const pill1 = document.getElementById('pill-step1');
    const pill2 = document.getElementById('pill-step2');

    if (stepNumber === 1) {
        s1Section.classList.add('active');
        s2Section.classList.remove('active');
        pill1.classList.add('active');
        pill2.classList.remove('active');
    } else if (stepNumber === 2) {
        s1Section.classList.remove('active');
        s2Section.classList.add('active');
        pill1.classList.remove('active');
        pill2.classList.add('active');
        
        // เมื่อเปลี่ยนมาหน้า 2 ให้ทำการอัปเดตแท็ก Engine พรีวิวด้านขวาทันที
        syncEngineTags();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// 3. STEP 1 LOGIC (ระบบวิเคราะห์บท)
// ==========================================
const storyInput = document.getElementById('storyInput');
const charCount = document.getElementById('charCount');

// ตรวจจับจำนวนตัวอักษรพิมพ์สด
storyInput.addEventListener('input', () => {
    charCount.textContent = storyInput.value.length + ' ตัวอักษร';
});

// ดักจับการส่งฟอร์ม Step 1
document.getElementById('scriptForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn1');
    const submitLabel = document.getElementById('submitLabel1');
    const tally = document.getElementById('tally1');
    const previewStatus = document.getElementById('previewStatus1');
    const resultsPanel = document.getElementById('results1');

    // เซ็ตสถานะ Loading แอนิเมชันสเลดขยับ
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    submitLabel.textContent = 'กำลังประมวลผล...';
    tally.classList.add('live');
    tally.innerHTML = '<span class="led"></span>AI WORKING';
    previewStatus.textContent = 'ระบบกำลังจัดสัดส่วนและแยกฉากละคร...';
    resultsPanel.classList.remove('show');

    setTimeout(() => {
        // คลายสถานะโหลด
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        submitLabel.textContent = 'วิเคราะห์อีกครั้ง';

        // ดึงค่าบันทึกเข้าสู่ State ส่วนกลาง
        globalState.storyText = storyInput.value;
        globalState.genre = document.getElementById('genreSelect').value;
        globalState.maxScenes = parseInt(document.getElementById('sceneMax').value, 10) || 5;

        // จำลองสร้างข้อมูลฉากใส่ลงฐาน State
        globalState.analyzedScenes = [];
        for(let i = 1; i <= globalState.maxScenes; i++) {
            globalState.analyzedScenes.push({
                num: String(i).padStart(2, '0'),
                title: `ฉากที่ ${i}: ลำดับเหตุการณ์ดำเนินเรื่องส่วนที่ ${i}`,
                mood: 'โทนภาพยนตร์ระทึกขวัญ · แสงสลัว',
                dialogue: `ตัวละคร A: บทสนทนาสำคัญประจำฉากย่อยชุดที่ ${i}`
            });
        }

        // แสดงผลลัพธ์ในหน้า Step 1
        document.getElementById('metaGenre').textContent = globalState.genre;
        document.getElementById('metaScenes').textContent = globalState.analyzedScenes.length + ' ฉาก';

        const sceneList1 = document.getElementById('sceneList1');
        sceneList1.innerHTML = globalState.analyzedScenes.map(s => `
            <div class="scene-card">
                <button class="scene-head" type="button">
                    <span><span class="scene-num">${s.num}</span> — ${s.title}</span>
                    <span>▾</span>
                </button>
                <div class="scene-body">
                    <div class="scene-body-inner">${s.dialogue}</div>
                </div>
            </div>
        `).join('');

        // ผูกฟังก์ชันเปิด-ปิด Accordion ดูเนื้อหาในสเต็ป
        sceneList1.querySelectorAll('.scene-head').forEach(head => {
            head.addEventListener('click', () => {
                const card = head.closest('.scene-card');
                const body = card.querySelector('.scene-body');
                const isOpen = card.classList.contains('open');
                card.classList.toggle('open');
                body.style.maxHeight = isOpen ? '0px' : body.scrollHeight + 'px';
            });
        });

        // อัปเดต UI มือถือด้านขวา
        document.getElementById('sceneCounter1').innerHTML = String(globalState.analyzedScenes.length).padStart(2, '0') + '<small>/ SCENES</small>';
        tally.classList.remove('live');
        tally.innerHTML = '<span class="led"></span>ANALYZED';
        previewStatus.textContent = 'การแบ่งฉากเสร็จสมบูรณ์ โปรดกดปุ่มสีเหลืองด้านล่างเพื่อไปหน้าถัดไป';
        resultsPanel.classList.add('show');
    }, 1200);
});

// ปุ่มกดสลับหน้าข้ามไป Step 2 (ดึงข้อมูลจาก State ล่าสุดไปทำงานต่อทันที)
document.getElementById('goToStep2Btn').addEventListener('click', () => {
    navigateTo(2);
});

document.getElementById('editBtn').addEventListener('click', () => {
    document.getElementById('results1').classList.remove('show');
    storyInput.focus();
});


// ==========================================
// 4. STEP 2 LOGIC (ระบบเจนเนอเรต Prompts)
// ==========================================
function syncEngineTags() {
    document.getElementById('tagImg').textContent = 'IMG: ' + document.getElementById('imgEngine').value;
    document.getElementById('tagVid').textContent = 'VID: ' + document.getElementById('vidEngine').value;
}

// ผูก Listener เปลี่ยนตัวเลือกให้รีเฟรชแท็กทันที
document.getElementById('imgEngine').addEventListener('change', syncEngineTags);
document.getElementById('vidEngine').addEventListener('change', syncEngineTags);

// ดักจับการส่งฟอร์มคำสั่งสร้าง Prompts
document.getElementById('configForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn2');
    const submitLabel = document.getElementById('submitLabel2');
    const tally = document.getElementById('tally2');
    const previewStatus = document.getElementById('previewStatus2');
    const workspace = document.getElementById('promptWorkspace');
    const resultsPanel = document.getElementById('results2');

    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    submitLabel.textContent = 'AI กำลังสร้างข้อความสั่งการ...';
    tally.classList.add('live-teal');
    tally.innerHTML = '<span class="led"></span>GENERATING';
    previewStatus.textContent = 'ระบบกำลังแปลงบทพูดให้เป็น Prompt ภาษาอังกฤษคุมสไตล์บอร์ด...';
    resultsPanel.classList.remove('show');

    setTimeout(() => {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        submitLabel.textContent = 'อัปเดตโครงคำสั่ง';

        const imgModel = document.getElementById('imgEngine').value;
        const vidModel = document.getElementById('vidEngine').value;

        // วนลูปอ่านข้อมูลฉากที่ฝากไว้ใน globalState นำมาประกอบโครงร่าง Prompt เป็นก้อนใหม่
        workspace.innerHTML = globalState.analyzedScenes.map(s => `
            <div class="scene-block">
                <div class="scene-head" style="cursor:default; background:var(--surface-2); font-weight:700;">
                    <span>SCENE ${s.num}</span>
                </div>
                <div class="prompt-group">
                    <div class="prompt-box">
                        <label>Image Prompt (${imgModel})</label>
                        <textarea readonly>Cinematic shot of scene ${s.num}, base on theme ${globalState.genre}, highly detailed, photo realistic, ultra lighting, --ar 9:16</textarea>
                    </div>
                    <div class="prompt-box">
                        <label>Video Motion Command (${vidModel})</label>
                        <textarea readonly>Slow cinematic panning video tracking the element, hyper realistic movement, 4k resolution</textarea>
                    </div>
                </div>
            </div>
        `).join('');

        tally.classList.remove('live-teal');
        tally.innerHTML = '<span class="led"></span>PROMPTS READY';
        previewStatus.textContent = 'สร้างโครง Prompt ครบถ้วน พร้อมส่งคิวงานผลิตคลาวด์';
        resultsPanel.classList.add('show');
    }, 1000);
});

// ปุ่มกดถอยหลังกลับไปสเต็ป 1 (ข้อมูลเนื้อเรื่องที่กรอกไว้ยังอยู่ครบถ้วน ไม่สูญหาย)
document.getElementById('backToStep1Btn').addEventListener('click', () => {
    navigateTo(1);
});

document.getElementById('confirmRenderBtn').addEventListener('click', () => {
    alert('ส่งข้อมูลโครงสร้างแคมเปญทั้งหมดเข้าสู่ระบบคิวเรนเดอร์ภาพยนตร์เรียบร้อยแล้วครับ!');
});