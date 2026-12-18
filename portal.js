(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const status = (msg, bad=false) => { $("status").textContent=msg; $("status").style.borderInlineStart=bad?"5px solid #ff5d6c":"5px solid #8b5cf6"; };
  const configured = window.MALO_SUPABASE_URL && window.MALO_SUPABASE_ANON_KEY &&
    !window.MALO_SUPABASE_URL.includes("PASTE_") && !window.MALO_SUPABASE_ANON_KEY.includes("PASTE_");
  if (!configured || !window.supabase) {
    $("setupWarning").classList.remove("portal-hidden");
    status("الإعداد غير مكتمل: اضبط Supabase أولًا.", true);
    return;
  }
  const db = window.supabase.createClient(window.MALO_SUPABASE_URL, window.MALO_SUPABASE_ANON_KEY);
  let user=null, profile=null, selectedPatient=null;
  const err = e => status(e?.message || "حدث خطأ غير متوقع", true);
  const show = (id,on) => $(id).classList.toggle("portal-hidden",!on);
  const safe = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const item = (title, detail, extra="") => `<div class="portal-item"><b>${safe(title)}</b><div class="portal-muted">${safe(detail||"")}</div>${extra}</div>`;
  $("role").addEventListener("change",()=>show("specialtyWrap",$("role").value==="doctor"));

  async function getProfile(){
    const {data,error}=await db.from("profiles").select("*").eq("id",user.id).single();
    if(error) throw error; profile=data;
  }
  async function boot(){
    const {data:{session}}=await db.auth.getSession();
    if(!session){show("authPanel",true);show("patientPanel",false);show("doctorPanel",false);status("سجل الدخول للمتابعة.");return;}
    user=session.user; await getProfile(); show("authPanel",false);
    if(profile.role==="patient"){show("patientPanel",true);show("doctorPanel",false);await loadPatient();}
    else if(profile.role==="doctor" && profile.is_verified===true){show("doctorPanel",true);show("patientPanel",false);$("doctorWelcome").textContent="أهلًا دكتور "+profile.full_name;await loadDoctor();}
    else if(profile.role==="doctor"){show("authPanel",false);show("patientPanel",false);show("doctorPanel",false);status("حساب الطبيب في انتظار مراجعة الإدارة وتأكيد بياناته قبل تفعيل الوصول لملفات المرضى.");}
    else {status("نوع الحساب غير معروف. تواصل مع الدعم.",true);}
    status("تم تسجيل الدخول بنجاح.");
  }
  $("signupBtn").onclick=async()=>{
    try{
      const email=$("email").value.trim(), password=$("password").value, name=$("fullName").value.trim(), role=$("role").value;
      if(!email||!name||password.length<8) return status("أدخل الاسم والبريد وكلمة مرور 8 أحرف على الأقل.",true);
      status("جاري إنشاء الحساب...");
      const {data,error}=await db.auth.signUp({email,password,options:{data:{full_name:name,role,specialty:$("specialty").value.trim()}}});
      if(error) throw error;
      if(data.session){user=data.user;await getProfile();await boot();}
      else status("تم إنشاء الحساب. افتح بريدك الإلكتروني لتأكيد الحساب، ثم سجل الدخول.");
    }catch(e){err(e);}
  };
  $("loginBtn").onclick=async()=>{
    try{status("جاري تسجيل الدخول...");const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});if(error)throw error;user=data.user;await boot();}
    catch(e){err(e);}
  };
  async function logout(){await db.auth.signOut();user=null;profile=null;selectedPatient=null;show("authPanel",true);show("patientPanel",false);show("doctorPanel",false);show("doctorPatientRecord",false);status("تم تسجيل الخروج.");}
  $("logoutPatient").onclick=logout;$("logoutDoctor").onclick=logout;

  async function loadPatient(){
    $("welcome").textContent="أهلًا "+(profile.full_name||"بك");
    $("pName").value=profile.full_name||"";$("pDob").value=profile.date_of_birth||"";$("pPhone").value=profile.phone||"";$("pGender").value=profile.gender||"";
    await Promise.all([loadRows("patient_conditions","diseaseList","لا توجد أمراض مسجلة",r=>item(r.condition_name,r.notes,`<button class="ghost" data-delete="patient_conditions" data-id="${r.id}">حذف</button>`)),
      loadRows("patient_allergies","allergyList","لا توجد حساسيات مسجلة",r=>item(r.substance,`${r.reaction||"لم تسجل أعراض"} — ${r.status==="confirmed"?"مؤكدة":"مشتبه بها"}`,`<button class="ghost" data-delete="patient_allergies" data-id="${r.id}">حذف</button>`)),
      loadRows("patient_medications","medicationList","لا توجد أدوية مسجلة",r=>item(r.drug_name,`${r.dose||"الجرعة غير مسجلة"} — ${r.is_active?"حالي":"سابق"}`,`<button class="ghost" data-delete="patient_medications" data-id="${r.id}">حذف</button>`)),
      loadAccessRequests()]);
  }
  async function loadRows(table,target,empty,render){
    const {data,error}=await db.from(table).select("*").eq("patient_id",user.id).order("created_at",{ascending:false});
    if(error)throw error;$(target).innerHTML=data.length?data.map(render).join(""):`<p class="portal-muted">${empty}</p>`;
  }
  $("saveProfile").onclick=async()=>{
    try{const {error}=await db.from("profiles").update({full_name:$("pName").value.trim(),date_of_birth:$("pDob").value||null,phone:$("pPhone").value.trim()||null,gender:$("pGender").value||null}).eq("id",user.id);if(error)throw error;status("تم حفظ بياناتك.");}
    catch(e){err(e);}
  };
  async function add(table,row){const {error}=await db.from(table).insert({...row,patient_id:user.id});if(error)throw error;await loadPatient();status("تمت الإضافة بنجاح.");}
  $("addDisease").onclick=async()=>{try{const n=$("diseaseName").value.trim();if(!n)return status("اكتب اسم الحالة أولًا.",true);await add("patient_conditions",{condition_name:n,notes:$("diseaseNotes").value.trim()||null});$("diseaseName").value="";$("diseaseNotes").value="";}catch(e){err(e);}};
  $("addAllergy").onclick=async()=>{try{const n=$("allergyName").value.trim();if(!n)return status("اكتب اسم الدواء أو المادة.",true);await add("patient_allergies",{substance:n,reaction:$("allergyReaction").value.trim()||null,status:$("allergyStatus").value});$("allergyName").value="";$("allergyReaction").value="";}catch(e){err(e);}};
  $("addMedication").onclick=async()=>{try{const n=$("medName").value.trim();if(!n)return status("اكتب اسم الدواء.",true);await add("patient_medications",{drug_name:n,dose:$("medDose").value.trim()||null,start_date:$("medStart").value||null,end_date:$("medEnd").value||null,is_active:$("medActive").value==="true"});$("medName").value="";$("medDose").value="";}catch(e){err(e);}};
  document.addEventListener("click",async e=>{const b=e.target.closest("[data-delete]");if(!b)return;try{const {error}=await db.from(b.dataset.delete).delete().eq("id",b.dataset.id).eq("patient_id",user.id);if(error)throw error;await loadPatient();status("تم الحذف.");}catch(ex){err(ex);}});
  async function loadAccessRequests(){
    const {data,error}=await db.from("doctor_patient_access").select("id,doctor_id,status,created_at,profiles!doctor_patient_access_doctor_id_fkey(full_name,specialty)").eq("patient_id",user.id).eq("status","pending");
    if(error)throw error;
    $("accessRequests").innerHTML=data.length?data.map(r=>item(r.profiles?.full_name||"طبيب",r.profiles?.specialty||"طلب وصول",`<button class="primary" data-approve="${r.id}">موافقة</button> <button class="ghost" data-deny="${r.id}">رفض</button>`)).join(""):"<p class='portal-muted'>لا توجد طلبات معلقة.</p>";
  }
  document.addEventListener("click",async e=>{
    const approve=e.target.closest("[data-approve]"),deny=e.target.closest("[data-deny]");if(!approve&&!deny)return;
    try{const id=(approve||deny).dataset.approve||(approve||deny).dataset.deny;const {error}=await db.from("doctor_patient_access").update({status:approve?"approved":"denied",decided_at:new Date().toISOString()}).eq("id",id).eq("patient_id",user.id);if(error)throw error;await loadAccessRequests();status("تم تحديث طلب الطبيب.");}catch(ex){err(ex);}
  });

  async function loadDoctor(){
    const {data,error}=await db.from("doctor_patient_access").select("patient_id,profiles!doctor_patient_access_patient_id_fkey(full_name,email,date_of_birth)").eq("doctor_id",user.id).eq("status","approved");
    if(error)throw error;
    $("doctorPatients").innerHTML=data.length?data.map(r=>`<div class="portal-item"><b>${safe(r.profiles?.full_name||"مريض")}</b><div class="portal-muted">${safe(r.profiles?.email||"")}</div><button class="primary" data-patient="${r.patient_id}">فتح الملف</button></div>`).join(""):"<p class='portal-muted'>لا يوجد مرضى وافقوا على مشاركة ملفاتهم حتى الآن.</p>";
  }
  $("requestAccess").onclick=async()=>{
    try{const email=$("patientEmail").value.trim().toLowerCase();if(!email)return status("اكتب بريد المريض.",true);
      const {data,error}=await db.rpc("request_patient_access",{patient_email:email});if(error)throw error;status(data||"تم إرسال طلب الوصول إذا كان البريد مسجلًا كمريض.");$("patientEmail").value="";
    }catch(e){err(e);}
  };
  document.addEventListener("click",async e=>{const b=e.target.closest("[data-patient]");if(!b)return;try{selectedPatient=b.dataset.patient;await loadPatientRecord();}catch(ex){err(ex);}});
  async function loadPatientRecord(){
    show("doctorPatientRecord",true);
    const {data:p,error:pe}=await db.from("profiles").select("full_name,email,date_of_birth,phone").eq("id",selectedPatient).single();if(pe)throw pe;
    $("recordTitle").textContent="ملف "+p.full_name;
    const [d,a,m,rx]=await Promise.all([
      db.from("patient_conditions").select("*").eq("patient_id",selectedPatient),
      db.from("patient_allergies").select("*").eq("patient_id",selectedPatient),
      db.from("patient_medications").select("*").eq("patient_id",selectedPatient),
      db.from("prescriptions").select("*").eq("patient_id",selectedPatient).order("created_at",{ascending:false})
    ]);
    for(const r of [d,a,m,rx])if(r.error)throw r.error;
    $("recordData").innerHTML=`<p>البريد: ${safe(p.email||"—")} | تاريخ الميلاد: ${safe(p.date_of_birth||"—")} | الهاتف: ${safe(p.phone||"—")}</p><h4>الأمراض</h4>${d.data.map(x=>item(x.condition_name,x.notes)).join("")||"لا يوجد"}<h4>الحساسية</h4>${a.data.map(x=>item(x.substance,x.reaction+" — "+x.status)).join("")||"لا يوجد"}<h4>الأدوية</h4>${m.data.map(x=>item(x.drug_name,x.dose+" — "+(x.is_active?"حالي":"سابق"))).join("")||"لا يوجد"}`;
    $("prescriptionList").innerHTML=rx.data.map(x=>item(x.drug_name,x.dose+" — "+(x.instructions||"") )).join("");
  }
  $("savePrescription").onclick=async()=>{
    try{if(!selectedPatient)return;const n=$("rxDrug").value.trim();if(!n)return status("اكتب اسم الدواء.",true);
      const {error}=await db.from("prescriptions").insert({patient_id:selectedPatient,doctor_id:user.id,drug_name:n,dose:$("rxDose").value.trim()||null,instructions:$("rxInstructions").value.trim()||null,prescribed_on:$("rxDate").value||null});
      if(error)throw error;await loadPatientRecord();$("rxDrug").value="";$("rxDose").value="";$("rxInstructions").value="";status("تم حفظ الوصفة.");
    }catch(e){err(e);}
  };
  db.auth.onAuthStateChange((_event,session)=>{if(!session){show("authPanel",true);show("patientPanel",false);show("doctorPanel",false);}});
  boot().catch(err);
})();