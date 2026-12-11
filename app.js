const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const seed=[
{id:1,name:"Aarav Mehta",sid:"STU-101",email:"aarav@example.com",course:"Computer Science",year:"2nd Year"},
{id:2,name:"Diya Reddy",sid:"STU-102",email:"diya@example.com",course:"Business Administration",year:"1st Year"},
{id:3,name:"Kabir Shah",sid:"STU-103",email:"kabir@example.com",course:"Computer Science",year:"3rd Year"},
{id:4,name:"Mira Nair",sid:"STU-104",email:"mira@example.com",course:"Data Science",year:"2nd Year"},
{id:5,name:"Ishaan Rao",sid:"STU-105",email:"ishaan@example.com",course:"Business Administration",year:"4th Year"},
{id:6,name:"Anaya Das",sid:"STU-106",email:"anaya@example.com",course:"Data Science",year:"1st Year"}
];
let students=JSON.parse(localStorage.getItem("campus_students")||"null")||seed;
let attendance=JSON.parse(localStorage.getItem("campus_attendance")||"{}");
const dateKey=new Date().toISOString().slice(0,10);
if(!attendance[dateKey])attendance[dateKey]={};
const initials=n=>n.split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function save(){localStorage.setItem("campus_students",JSON.stringify(students));localStorage.setItem("campus_attendance",JSON.stringify(attendance))}
function row(s,withAction=false){return `<tr><td><div class="student-cell"><span class="mini-avatar">${initials(s.name)}</span>${esc(s.name)}</div></td><td>${esc(s.sid)}</td>${withAction?`<td>${esc(s.email)}</td>`:""}<td>${esc(s.course)}</td><td>${esc(s.year)}</td>${withAction?`<td><button class="action" data-delete="${s.id}">Remove</button></td>`:`<td><span class="tag">Enrolled</span></td>`}</tr>`}
function render(){
 const marked=attendance[dateKey]||{},present=students.filter(s=>marked[s.id]==="Present").length,absent=students.filter(s=>marked[s.id]==="Absent").length;
 $("#total-count").textContent=students.length;$("#present-count").textContent=present;$("#absent-count").textContent=absent;$("#course-count").textContent=new Set(students.map(s=>s.course)).size;
 $("#recent-table").innerHTML=students.slice(-5).reverse().map(s=>row(s)).join("")||'<tr><td colspan="5">No students yet.</td></tr>';
 const query=$("#search").value.toLowerCase(),course=$("#course-filter").value;
 const filtered=students.filter(s=>(!course||s.course===course)&&[s.name,s.sid,s.course,s.email].some(v=>v.toLowerCase().includes(query)));
 $("#students-table").innerHTML=filtered.map(s=>row(s,true)).join("")||'<tr><td colspan="6">No matching students.</td></tr>';
 const courses=[...new Set(students.map(s=>s.course))],old=$("#course-filter").value;
 $("#course-filter").innerHTML='<option value="">All courses</option>'+courses.map(c=>`<option>${esc(c)}</option>`).join("");$("#course-filter").value=old;
 $("#attendance-table").innerHTML=students.map(s=>`<tr><td><div class="student-cell"><span class="mini-avatar">${initials(s.name)}</span>${esc(s.name)}</div></td><td>${esc(s.sid)}</td><td>${esc(s.course)}</td><td><button class="action" data-attend="${s.id}" data-value="Present">Present</button> <button class="action" data-attend="${s.id}" data-value="Absent">Absent</button> <span class="tag ${(marked[s.id]||"").toLowerCase()}">${marked[s.id]||"Not marked"}</span></td></tr>`).join("")||'<tr><td colspan="4">No students yet.</td></tr>';
}
function navigate(page){$$(".page").forEach(p=>p.classList.add("hidden"));$(`#${page}-page`).classList.remove("hidden");$$(".nav").forEach(a=>a.classList.toggle("active",a.dataset.page===page));$("#page-title").textContent=page[0].toUpperCase()+page.slice(1);location.hash=page}
$$("[data-page]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();navigate(a.dataset.page)}));
function openModal(){$("#student-dialog").showModal()}
$("#add-student").onclick=openModal;$("#add-student-2").onclick=openModal;$$("[data-close]").forEach(b=>b.onclick=()=>$("#student-dialog").close());
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
$("#student-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),sid=f.get("sid").trim();if(students.some(s=>s.sid.toLowerCase()===sid.toLowerCase())){toast("That student ID already exists.");return}students.push({id:Date.now(),name:f.get("name").trim(),sid,email:f.get("email").trim(),course:f.get("course").trim(),year:f.get("year")});save();render();e.target.reset();$("#student-dialog").close();toast("Student added successfully.")});
$("#search").addEventListener("input",render);$("#course-filter").addEventListener("change",render);
document.addEventListener("click",e=>{const del=e.target.closest("[data-delete]");if(del){students=students.filter(s=>s.id!==Number(del.dataset.delete));save();render();toast("Student removed.")}const att=e.target.closest("[data-attend]");if(att){attendance[dateKey][att.dataset.attend]=att.dataset.value;save();render();toast("Attendance updated.")}});
const pretty=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"});$("#date-label").textContent=pretty;$("#attendance-date").textContent=pretty;
render();navigate(["students","attendance"].includes(location.hash.slice(1))?location.hash.slice(1):"dashboard");
