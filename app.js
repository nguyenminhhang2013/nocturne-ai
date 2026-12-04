const $=id=>document.getElementById(id);
const KEY='nocturne-v1';
let state=JSON.parse(localStorage.getItem(KEY)||'null')||{characters:[
{id:'sae',name:'Sae',desc:'Điềm tĩnh, sắc sảo, ít nói',personality:'Điềm tĩnh, quan sát tinh tế, nói ngắn gọn nhưng có chiều sâu.',greeting:'Đến rồi à? Hôm nay có chuyện gì muốn kể ta nghe?',memory:'',events:[],messages:[]},
{id:'lune',name:'Lune',desc:'Dịu dàng, trầm lặng, thích văn chương',personality:'Dịu dàng, giàu hình ảnh, thích những cuộc trò chuyện sâu lắng.',greeting:'Ngoài kia trời tối rồi. Cậu muốn kể mình nghe điều gì?',memory:'',events:[],messages:[]}
],checkin:{lastDate:'',streak:0,points:0,history:[]},selectedModel:'literary'};
let activeId=null;
const modelNames={literary:'Literary',roleplay:'Roleplay',storyteller:'Storyteller',casual:'Casual'};
const modelHints={literary:'Văn chương, giàu hình ảnh',roleplay:'Nhập vai, giữ tính cách',storyteller:'Kể chuyện, phát triển tình tiết',casual:'Tự nhiên, gần gũi'};
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function active(){return state.characters.find(c=>c.id===activeId)}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
function renderCharacters(){$('characterList').innerHTML='';state.characters.forEach(c=>{const el=document.createElement('div');el.className='character-card';el.innerHTML=`<div class="avatar">${escapeHtml(c.name[0]||'✦')}</div><div class="char-info"><strong>${escapeHtml(c.name)}</strong><span>${escapeHtml(c.desc||'Nhân vật của bạn')}</span></div><div class="chevron">›</div>`;el.onclick=()=>openChat(c.id);$('characterList').append(el)})}
function openChat(id){activeId=id;const c=active();$('homeView').classList.add('hidden');$('chatView').classList.remove('hidden');$('chatName').textContent=c.name;$('chatDesc').textContent=c.desc||'Không gian trò chuyện của bạn';$('chatAvatar').textContent=c.name[0]||'✦';$('modelSelect').value=state.selectedModel||'literary';renderMessages();if(!c.messages.length){c.messages.push({role:'ai',text:c.greeting||'Chào cậu.'});save();renderMessages()}}
function renderMessages(){const box=$('messages');box.innerHTML='';active().messages.forEach(m=>{const el=document.createElement('div');el.className='bubble '+(m.role==='user'?'user':'ai');el.textContent=m.text;box.append(el)});box.scrollTop=box.scrollHeight}
function send(){const text=$('messageInput').value.trim();if(!text)return;const c=active();c.messages.push({role:'user',text});$('messageInput').value='';save();renderMessages();setTimeout(()=>{c.messages.push({role:'ai',text:'['+modelNames[state.selectedModel]+' · '+modelHints[state.selectedModel]+']\\nNocturne đã lưu tin nhắn này. Đây là bản thử nghiệm giao diện; chưa kết nối AI API nên chưa thể tạo câu trả lời thật.'});save();renderMessages()},300)}
function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function renderCheckin(){const c=state.checkin;const done=c.lastDate===today();$('streakCount').textContent=c.streak;$('pointCount').textContent=c.points;$('checkinBtn').disabled=done;$('checkinBtn').textContent=done?'Đã điểm danh hôm nay':'Điểm danh hôm nay';$('checkinMessage').textContent=done?'Hôm nay đã ghi danh. Hẹn gặp lại ngày mai!':'Mỗi ngày điểm danh nhận 10 điểm.'}
function doCheckin(){const c=state.checkin,t=today();if(c.lastDate===t)return;const d=new Date();d.setDate(d.getDate()-1);const y=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');c.streak=c.lastDate===y?c.streak+1:1;c.points+=10;c.lastDate=t;c.history.unshift(t);save();renderCheckin()}
$('sendBtn').onclick=send;$('messageInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}});
$('backBtn').onclick=()=>{$('chatView').classList.add('hidden');$('homeView').classList.remove('hidden');activeId=null};
$('addCharacterBtn').onclick=()=>{$('characterForm').reset();$('characterDialog').showModal()};
$('characterForm').addEventListener('submit',e=>{if(e.submitter?.id==='saveCharacterBtn'){e.preventDefault();const name=$('charName').value.trim();if(!name)return;state.characters.push({id:'c'+Date.now(),name,desc:$('charDesc').value.trim(),personality:$('charPersonality').value.trim(),greeting:$('charGreeting').value.trim(),memory:'',events:[],messages:[]});save();$('characterDialog').close();renderCharacters()}});
$('memoryBtn').onclick=()=>{$('memoryText').value=active().memory||'';$('memoryEvents').value=(active().events||[]).join('\\n');$('memoryDialog').showModal()};
$('saveMemoryBtn').onclick=e=>{e.preventDefault();active().memory=$('memoryText').value;active().events=$('memoryEvents').value.split('\\n').map(x=>x.trim()).filter(Boolean);save();$('memoryDialog').close()};
$('modelSelect').onchange=()=>{state.selectedModel=$('modelSelect').value;save()};
$('checkinBtn').onclick=doCheckin;
$('navCheckin').onclick=()=>{$('homeView').classList.remove('hidden');$('chatView').classList.add('hidden');document.querySelector('.checkin-card').scrollIntoView({behavior:'smooth',block:'center'})};
$('navMemory').onclick=()=>{if(activeId)$('memoryBtn').click();else alert('Mở một nhân vật trước để chỉnh ký ức của nhân vật đó.')};
$('settingsBtn').onclick=()=>$('settingsDialog').showModal();
$('clearDataBtn').onclick=e=>{e.preventDefault();if(confirm('Xóa toàn bộ dữ liệu trên thiết bị này?')){localStorage.removeItem(KEY);location.reload()}};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
renderCharacters();renderCheckin();
