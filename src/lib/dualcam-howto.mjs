import zh from '../data/dualcam-howto/zh-Hans.json';
import en from '../data/dualcam-howto/en-US.json';
import th from '../data/dualcam-howto/th.json';
import cards from '../data/dualcam-howto/other.json';

const photos = new Set(['christmas-photo-card','summit-clouds-and-selfie','wedding-aisle-reaction','dual-camera-live-photo']);
const byLanguage = { 'zh-Hans': zh, 'en-US': en, th };
export const howLabel = (locale, slug) => ({
  'zh-Hans': photos.has(slug) ? '这张怎么拍' : '这段怎么拍', 'en-US': 'How to shoot it', th: 'ดูวิธีถ่าย'
}[locale] ?? cards[locale]?.link);
export function shotGuide(locale, slug) {
  return byLanguage[locale]?.[slug] ?? (slug === 'christmas-photo-card' ? cards[locale] : undefined);
}

// Positions in each original edit, not shared timestamps across languages.
// Each strip shows the same sequence: where the phone is, camera state, result.
export const shotCues = {
  'rainbow-and-reaction': {"lang": "en-US", "intro": "Jump to the preview, the recording indicator or the saved result.", "back": "Back to the rainbow tutorial", "clips": [[14, "Check both views"], [20, "Find the square"], [36.55, "Replay the rainbow"]]},
  'countdown-sign-selfie-window': {"lang": "en-US", "intro": "Jump to the blocked sign, the fix or the saved clip.", "back": "Back to the countdown guide", "clips": [[9.9, "Find the hidden number"], [12.8, "Lower the sign"], [36.2, "Check the saved clip"]]},
  'gift-reveal-together': {"lang": "en-US", "intro": "Jump to the mode, record button or replay.", "back": "Back to the steps", "clips": [[3, "Check Together"], [9, "Start recording"], [26, "Replay both views"]]},
  'three-seconds-for-cocoa': {"lang": "en-US", "intro": "Tap a frame to jump to that step.", "back": "Back to the steps", "clips": [[5.81, "Open Camera and tap Timer"], [7.32, "Choose 3 s"], [18.05, "Wait for the recording clock"]]},
  'pinch-the-basket-window': {"lang": "th", "intro": "แตะภาพเพื่อดูจังหวะนั้นในคลิป", "back": "กลับไปดูวิธีถ่าย", "clips": [[5.618, "ดูก่อนว่ากรอบบังอะไร"], [14.94, "จีบสองนิ้วในกรอบเล็ก"], [26.9, "ดูผลหลังอัด"]]},
  'swap-the-tasting-window': {"lang": "th", "intro": "แตะภาพเพื่อดูขั้นตอนในคลิป", "back": "กลับไปดูวิธีถ่าย", "clips": [[6.5, "เลือกภาพซ้อนภาพ"], [13.2, "แตะรูปเล็กสองครั้ง"], [17.1, "สลับกลับไปที่ขนม"]]},
  'dumplings-in-two-halves': {"lang": "zh-Hans", "intro": "点一张图，跳到对应操作", "back": "回到步骤", "clips": [[5.0, "看「同时拍」的位置"], [9.8, "选上下布局"], [21.3, "确认开始录像"]]},
  'save-the-crooked-one': {"lang": "zh-Hans", "intro": "点画面，从这一秒看原片", "back": "回到拍法", "clips": [[26.1, "对准碟子和室友"], [28.1, "按下录像"], [32.4, "转碟认出饺子"]]},
  'one-last-stamp': {"lang": "en-US", "intro": "Play each moment in the film", "back": "Back to the steps", "clips": [[21.3, "Frame the paper"], [23.233, "Record button"], [26.6, "The upside-down flamingo"]]},
  'no-sulking': {"lang": "th", "intro": "แตะภาพเพื่อดูฉากนี้ในคลิป", "back": "กลับไปดูวิธีถ่าย", "clips": [[25.7, "จัดมุมให้เห็นกระดาน"], [27.6, "ปุ่มบันทึก"], [30.6, "สีหน้าตอนแพ้"]]},
  'save-my-spot': {"lang": "en-US", "intro": "Play each moment in the film", "back": "Back to the steps", "clips": [[19.36, "Frame the chair"], [21.98, "Record button"], [26.96, "My reaction"]]},
  'two-beginners': {"lang": "zh-Hans", "intro": "点画面，从这一秒看原片", "back": "回到拍法", "clips": [[14.87, "面对面坐"], [18.83, "按下录像"], [20.27, "同时喊教练"]]},
  'six-is-for-humans': {"lang": "th", "intro": "แตะภาพเพื่อดูฉากนี้ในคลิป", "back": "กลับไปดูวิธีถ่าย", "clips": [[25.7, "นั่งหันหาน้อง"], [28.96, "ปุ่มบันทึก"], [31.63, "หันกลับมา"]]},
  'liang-wan-ting-zai-zhou': {"lang": "zh-Hans", "intro": "点画面，从这一秒看原片", "back": "回到拍法", "clips": [[28.8, "隔着柜台"], [34.72, "按下录像"], [38.93, "我应了一声"]]},
  'where-did-my-eyes-go': {"lang": "th", "intro": "แตะภาพเพื่อดูฉากนี้ในคลิป", "back": "กลับไปดูวิธีถ่าย", "clips": [[23.1, "นั่งตรงข้ามคนวาด"], [32.05, "ปุ่มบันทึก"], [36.65, "หัวเราะตามรูป"]]},
  'mom-in-the-shot': {
    lang: 'zh-Hans', intro: '点画面，从这一秒看原片', back: '回到拍法',
    clips: [[20,'面对面站'], [22.75,'看录像键'], [25.5,'等她招手']]
  },
  'who-opens-monday': {
    lang: 'en-US', intro: 'Play each moment in the film', back: 'Back to the steps',
    clips: [[22.9,'Phone position'],[24.3,'Record button'],[26.5,'The key goes up']]
  },
  'moms-first-day-off': {
    lang: 'th', intro: 'แตะภาพเพื่อดูฉากนี้ในคลิป', back: 'กลับไปดูวิธีถ่าย',
    clips: [[21,'นั่งตรงข้ามแม่'],[23.15,'เริ่มอัดวิดีโอ'],[30,'ยิ้มพร้อมกัน']]
  },
  'next-wednesday': {
    lang: 'th', intro: 'แตะภาพเพื่อดูฉากนี้ในคลิป', back: 'กลับไปดูวิธีถ่าย',
    clips: [[69,'ตำแหน่งมือถือ'],[74.24,'ปุ่มบันทึก'],[76.2,'แม่เลื่อนจาน']]
  }
};
