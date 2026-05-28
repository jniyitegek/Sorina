'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

export type Language = 'rw' | 'en'

// ─── TRANSLATION DICTIONARY ────────────────────────────────────
export const translations = {
  rw: {
    // Navigation
    nav_dashboard: 'Imibare',
    nav_browse_jobs: 'Shaka Akazi',
    nav_messages: 'Ubutumwa',
    nav_earnings: 'Amafaranga',
    nav_profile: 'Umwirondoro',
    nav_verification: 'Ubugenzuzi',
    nav_settings: 'Igenamiterere',
    nav_logout: 'Sohoka',
    nav_login: 'Injira',
    nav_signup: 'Iyandikishe',
    nav_find_work: 'Shaka Akazi',
    nav_reviews: 'Ibitekerezo',
    nav_main: 'Ibikuru',
    nav_account: 'Konti',

    // Landing / Hero Page
    hero_title: 'Hindura imirimo itazwi kuba CV ihoraho kandi yemejwe',
    hero_subtitle: 'SORINA izamura imirimo y\'amaboko n\'itazwi mu buryo bw\'umwuga. Duhindura imirimo itazwi y\'amasaha 4—kuva ku makanika kugeza ku basukuzi—kuba CV ihoraho kandi yemejwe ya SORINA ishingiye ku gipimo cy\'ikizere cyawe.',
    hero_start_cv: 'Tangira CV yawe ya SORINA',
    hero_go_dashboard: 'Jya ku Mibare',
    hero_browse_workers: 'Reba abakozi bacu bafite ikizere cyemejwe',
    hero_the_cv: 'CV ya SORINA',
    hero_trust_score: 'Igipimo cy\'Ikizere cyo Kurema Icyizere',
    hero_how_works: 'Uburyo CV ya SORINA ikora',
    hero_peop_stories: 'Abantu Nyabo, CV z\'Imyuga',
    landing_verify_someone: 'Genzura Umukozi',
    landing_verified_workers: 'Abakozi Bemewe',
    landing_social_proof: 'Imirimo itazwi irenga 5,000 imaze kwemezwa.',
    landing_do_work: '1. Kora Akazi',
    landing_do_work_desc: 'Kora imirimo yawe isanzwe y\'igihe gito nk\'uko bisanzwe—yaba isuku y\'amasaha 4 cyangwa gukora imodoka byihuse.',
    landing_get_verified: '2. Emeza Akazi',
    landing_get_verified_desc: 'Tuma umukoresha wawe yemeza akazi wakoze binyuze kuri SORINA, handikwe neza igihe wamaze, imyitwarire, n\'ubuhanga wakoresheje.',
    landing_build_trust: '3. Wubake Ikizere cyawe',
    landing_build_trust_desc: 'Ayo masaha make arakubana! Imirimo yemejwe yubaka CV yawe ya SORINA n\'igipimo cy\'ikizere, bikugururira andi mahirwe y\'akazi meza.',
    landing_proof_of_work: 'Ubuhamya bw\'Imirimo',
    landing_workers_desc: 'Aba bakozi bahinduye imirimo yabo y\'amaboko kuba igipimo cy\'ikizere cyo hejuru, berekana ubwizerwe bwabo ku bakoresha b\'ejo hazaza.',
    landing_need_build: 'Ukeneye kongera igipimo cyawe?',
    landing_find_gigs: 'Shaka akazi k\'igihe gito kugira ngo wubake CV yawe ya SORINA.',
    landing_browse_jobs: 'Shakisha akazi gahari',
    landing_empowering: 'Gushoboza urwego rw\'amaboko binyuze mu gipimo cy\'ikizere n\'imyirondoro y\'imyuga yemejwe.',

    // Dashboard General
    dash_welcome: 'Kaze neza kandi',
    dash_snapshot: 'Dore incamake y\'ibikorwa byawe kuri SORINA.',
    dash_trust_score: 'Igipimo cy\'Ikizere',
    dash_jobs_completed: 'Imirimo Yarangiye',
    dash_success_rate: 'Igipimo cy\'Imirimo Yagenze Neza',
    dash_active_job_posts: 'Akazi Gakomeje',
    dash_total_verified_workers: 'Abakozi Bose Bemewe',
    dash_completed_tasks: 'Imirimo Yarangiye',
    dash_verify_experience: 'Genzura Ibikorwa by\'Umukozi',
    dash_verify_experience_desc: 'Tanga inyemezabushobozi kandi wandike imirimo wampaye kuri CV ya SORINA.',
    dash_enter_worker_id: 'Andika imyirondoro ya SORINA y\'imigabane 6 y\'Umukozi *',
    dash_post_task: 'Tanga Akazi / Umurimo Gashya',
    dash_post_task_desc: 'Tanga itangazo ry\'akazi hanyuma uhure n\'abanyamwuga bemewe.',
    dash_your_posted_jobs: 'Imirimo Witanze',
    dash_verification_status: 'Imiterere y\'Ubugenzuzi',
    dash_recent_verifications: 'Inyemezabushobozi za Vuba',
    dash_settle_now: 'Ishura Ubu',
    dash_pending: 'Bitegereje',
    dash_passed: 'Byemejwe',
    dash_approved: 'Byemejwe',
    dash_untrusted_alert: '🚨 IKIBEZO KIKOMEYE: UMWIRONDORO KURI CV HAGARIKWAGUTSWE',
    dash_untrusted_desc: 'Ufite komisiyo y\'urubuga itemewe y\'amafaranga yishyuwe mu ntoki yageze ku masaha 24 atarishyurwa. Igipimo cy\'ikizere cyawe cyashyizwe kuri 0% kandi umwirondoro wawe ntugaragara.',
    dash_untrusted_sub: 'Nyamuneka reba urutonde rw\'inyemezabushobozi hanyuma ukande "Ishura Ubu" kugira ngo uhite ugaruka mu bakozi bemewe.',
    dash_action_unsettled: 'Ubwishyu bw\'Imirimo Butarangiye',
    dash_action_unsettled_desc: 'Ufite inyemezabushobozi nshya z\'imirimo itarishyurwa. Nyamuneka wishyure komisiyo ya 5% kugira ngo yongezwe kuri CV yawe ugarukane ikizere gikwiye.',

    // Profile Settings
    profile_title: 'Umwirondoro Wanjye',
    profile_subtitle: 'Cunga imirimo n\'inyemezabushobozi byawe kuri SORINA.',
    profile_edit: 'Hindura Umwirondoro',
    profile_share_cv: 'Sangiza abandi CV',
    profile_preview_cv: 'Igaragaza rya CV',
    profile_about: 'Ibyerekeye Umwuga',
    profile_skills: 'Ubuhanga Byemejwe',
    profile_contact: 'Uburyo bwo Kumfata',
    profile_phone: 'Terefone',
    profile_email: 'Imeli',
    profile_location: 'Aho Uherereye',
    profile_sorina_id: 'Nomero ya SORINA',
    profile_id_verified: 'Indangamuntu Yemejwe',
    profile_skills_verified: 'Ubuhanga Bwakuweho',
    profile_background_checked: 'Imyitwarire Yagenzuwe',
    profile_references_verified: 'Abahamya Bagenzuwe',
    profile_cv_public: 'CV Igaragarira Bose',

    // Share Alerts
    share_copied: 'Nyakoporwa Kuri Clipboard!',
    share_your_link: 'Ihuza rya CV yawe ya SORINA',

    // Jobs Feed & Client Actions
    jobs_title: 'Shaka Akazi Kahari',
    jobs_create_title: 'Tanga Akazi Gashya',
    jobs_browse_subtitle: 'Shaka akazi k\'igihe gito kugira ngo wubake CV yawe ya SORINA.',
    jobs_apply_now: 'Saba Akazi',
    jobs_view_applicants: 'Reba Abasabye',
    jobs_sorina_id_sync: 'Nomero ya SORINA',
    jobs_proposed_rate: 'Igiciro usaba (RWF)',
    jobs_message: 'Ubutumwa cyangwa Terefone',
    jobs_post_job: 'Tanga Akazi',
    jobs_active_posts: 'Imirimo Witanze',
    jobs_urgency: 'Ubwihutirwe',
    jobs_budget: 'Ingengo y\'Imari',

    // Public CV & Modal CV
    cv_title: 'CV Yemejwe ya SORINA',
    cv_download_pdf: 'Kuramo PDF',
    cv_about_me: 'Ibyerekeye Jye',
    cv_education: 'Amashuri n\'Amahugurwa',
    cv_work_exp: 'Imirimo Yemejwe ku Ruganda',
    cv_trust_verify: 'Ubugenzuzi bw\'Ikizere bwa SORINA',
    cv_dynamic_refs: 'Abahamya',
    cv_certified: 'Iyi CV yemejwe kandi itunganywa n\'urubuga rwa SORINA.',
    cv_view_public: 'Reba CV Yagutse',

    // Call Drawer & Actions
    action_message_worker: 'Ohereza Ubutumwa',
    action_call: 'Hamagara',
    action_start_call: 'Tangira Guhamagara',
    action_close: 'Funga',
    action_get_in_touch: 'Uburyo bwo Kumfata',

    // General Onboarding
    onboard_title: 'Emeza Umwirondoro Wawe',
    onboard_desc: 'Kugira ngo wubake ikizere kuri SORINA, dukeneye kugenzura Indangamuntu yawe.',
    onboard_id_num: 'Nomero y\'Indangamuntu *',
    onboard_id_doc: 'Emeza Indangamuntu yawe (Ifoto cyangwa PDF) *',
    onboard_profession: 'Ni uwuhe mwuga wihaye?',
    onboard_prof_desc: 'Tunganya umwuga wawe mukuru ndetse n\'aho uherereye.',
    onboard_skills: 'Hitamo Ubuhanga bwawe',
    onboard_skills_desc: 'Emeza ubuhanga wize. Abakoresha bazagenda babihamya iyo urangije imirimo wabahaye.',
    onboard_continue: 'Komeza →',
    onboard_complete: 'RANGIZA UMWIRONDORO ✓',
    onboard_id_secure: 'Indangamuntu yawe ibikwa neza kandi ikoreshwa gusa mu kugenzura imyitwarire.',
    onboard_file_attach: 'Shyiraho inyandiko hano, cyangwa shakisha',
    onboard_file_attached: 'Inyandiko yometse: ',
    onboard_specialization: 'Umwuga w\'ibanze *',
    onboard_specialization_placeholder: 'urugero: Umwuzuzi w\'amashanyarazi, Umukanika',
    onboard_location: 'Aho uherereye *',
    onboard_location_placeholder: 'urugero: Kigali, Rwanda',
    onboard_back: 'Subira inyuma',
    onboard_add_other_skills: 'Ongeraho ubundi buhanga',
    onboard_add_other_skills_placeholder: 'Andika ubuhanga hanyuma ukande Enter',
    onboard_add_button: 'Ongeraho',
    onboard_submitting: 'Birimo koherezwa...',

    // Profile Additional
    profile_loading: 'Birimo gukurwa...',
    profile_phone_req: 'Nomero ya terefone irakenewe.',
    profile_save_fail: 'Gubika byanze. Nyamuneka gerageza kandi.',
    profile_full_name: 'Izina ryose',
    profile_mandatory: 'Ntabanduka',
    profile_optional: 'Ntabwo ari ngombwa',
    profile_saving: 'Birimo kubikwa...',
    profile_save: 'Bika',
    profile_cancel: 'Hagarika',
    profile_employer_acct: 'Konti y\'Umukoresha ya SORINA',
    profile_employer_title: 'Umwirondoro w\'Umukoresha',
    profile_employer_sub: 'Cunga amakuru ya konti yawe y\'umukoresha.',
    profile_add_specialization: 'Andika umwuga w\'ibanze',
    profile_add_location: 'Andika aho uherereye',
    profile_not_added_req: 'Ntabwo yashyizwemo (Irakenewe)',
    profile_not_added_opt: 'Ntabwo yashyizwemo (Ntabwo ari ngombwa)',
    profile_trust_desc: 'Bishingiye ku mateka yawe n\'amanota wahawe ku mirimo yarangiye. Wishyurire ku gihe komisiyo zose z\'urubuga kugira ngo urinde igipimo cyawe!',
    profile_no_skills_yet: 'Nta buhanga burandikwa.',
    profile_verified_work_history: 'Imirimo Yemejwe',
    profile_no_work_history: 'Nta mirimo yemejwe yanditswe.',
    profile_verified_by: 'Yemejwe na',
    profile_skills_placeholder: 'Ubuhanga butandukanyijwe n\'akabago (urugero: Ubwubatsi, Imiyoboro)',
    profile_bio_placeholder: 'Bwira abakoresha iby\'imirimo wakoze...',
    profile_bio_empty: 'Ongeraho amakuru akwerekeye kugira ngo ubwire abakoresha iby\'amateka yawe n\'ubuhanga bwawe!',

    // CV-Specific Additional
    cv_live_preview: 'Kureba CV Ubu',
    cv_verified_pro: 'Umwuga Wemewe',
    cv_contact: 'Uburyo bwo Kumfata',
    cv_skills: 'Ubuhanga',
    cv_languages: 'Indimi',
    cv_references: 'Abahamya',
    cv_verified_jobs: 'Imirimo Yemejwe',
    cv_verified_trade_training: 'Amahugurwa Yemejwe',
    cv_vocational_cert: 'Impamyabushobozi y\'Imyuga',
    cv_vocational_desc: 'Yarangije amahugurwa yihariye mu mirimo y\'amaboko, gusuzuma ibikoresho, umutekano, no kugerageza ibikoresho.',
    cv_verified_job_badge: 'Akazi Kemewe',
    cv_member_since: 'Umuryango kuva',
    cv_about: 'Ibyerekeye Jye',
    cv_private_alert: 'Iyi CV yemejwe ntabwo igaragarira bose',
    cv_not_found_alert: 'CV y\'Umwuga ntibonetse',
    cv_unavailable_alert: 'CV Yemejwe Ntabwo Iboneka',
    cv_unable_retrieve: 'Ntibishoboka gukuraho amakuru y\'umwirondoro w\'umukozi.',
    cv_back_platform: 'Subira ku Rubuga',
    cv_loading_compiling: 'Birimo gutegurwa...',
  },
  en: {
    // Navigation
    nav_dashboard: 'Dashboard',
    nav_browse_jobs: 'Browse Jobs',
    nav_messages: 'Messages',
    nav_earnings: 'Earnings',
    nav_profile: 'My Profile',
    nav_verification: 'Verification Panel',
    nav_settings: 'Settings',
    nav_logout: 'Logout',
    nav_login: 'Login',
    nav_signup: 'Sign Up',
    nav_find_work: 'Find Work',
    nav_reviews: 'Reviews',
    nav_main: 'Main',
    nav_account: 'Account',

    // Landing / Hero Page
    hero_title: 'Settle unrecorded jobs into a permanent, verified CV',
    hero_subtitle: 'SORINA elevates the vocational and informal sector into professional careers. We turn unrecorded 4-hour jobs—from casual mechanics to cleaners—into a permanent, verified SORINA CV powered by your Trust Score.',
    hero_start_cv: 'Start Your SORINA CV',
    hero_go_dashboard: 'Go to Dashboard',
    hero_browse_workers: 'Browse highly-rated, verified vocational workers',
    hero_the_cv: 'The SORINA CV',
    hero_trust_score: 'Dynamic Trust Score to Build Trust',
    hero_how_works: 'How the SORINA CV Works',
    hero_peop_stories: 'Real People, Professional CVs',
    landing_verify_someone: 'Verify Someone',
    landing_verified_workers: 'Verified Workers',
    landing_social_proof: 'Over 5,000 casual jobs professionally verified.',
    landing_do_work: '1. Do the Work',
    landing_do_work_desc: 'Complete your casual, short-term jobs just as you normally would—whether it is a 4-hour cleaning shift or a quick mechanic repair.',
    landing_get_verified: '2. Get Verified',
    landing_get_verified_desc: 'Have your employer or client easily submit a verification through SORINA, officially recording your time, behavior, and skills applied.',
    landing_build_trust: '3. Build Your Trust Score',
    landing_build_trust_desc: 'Those short hours add up! Your verified jobs dynamically generate your SORINA CV and Trust Score, unlocking better professional opportunities.',
    landing_proof_of_work: 'Proof of Work',
    landing_workers_desc: 'These vocational workers have transformed their casual jobs into high Trust Scores, proving their reliability to future employers.',
    landing_need_build: 'Need to build your score?',
    landing_find_gigs: 'Find short-term gigs to add to your SORINA CV.',
    landing_browse_jobs: 'Browse open jobs',
    landing_empowering: 'Empowering the informal sector through verified Trust Scores and professional CVs.',

    // Dashboard General
    dash_welcome: 'Welcome back',
    dash_snapshot: "Here's a snapshot of your SORINA activity.",
    dash_trust_score: 'Trust Score',
    dash_jobs_completed: 'Jobs Completed',
    dash_success_rate: 'Success Rate',
    dash_active_job_posts: 'Active Job Posts',
    dash_total_verified_workers: 'Total Verified Workers',
    dash_completed_tasks: 'Completed Tasks',
    dash_verify_experience: 'Verify a Worker\'s Experience',
    dash_verify_experience_desc: 'Submit rating and record work experience on a professional\'s SORINA CV.',
    dash_enter_worker_id: 'Enter Worker\'s 6-digit SORINA ID *',
    dash_post_task: 'Post a Job / Task',
    dash_post_task_desc: 'Advertise task and connect with verified experts.',
    dash_your_posted_jobs: 'Your Posted Jobs',
    dash_verification_status: 'Verification Status',
    dash_recent_verifications: 'Recent Verifications',
    dash_settle_now: 'Settle Now',
    dash_pending: 'Pending',
    dash_passed: 'Passed',
    dash_approved: 'Approved',
    dash_untrusted_alert: '🚨 CRITICAL WARNING: PROFILE CV SUSPENDED',
    dash_untrusted_desc: 'You have pending platform commissions from cash payments that have remained unpaid for more than 24 hours. Your Trust Score has been set to 0% and your profile is hidden.',
    dash_untrusted_sub: 'Please look at the "Recent Verifications" list below and click "Settle Now" on any pending items to instantly restore your public status.',
    dash_action_unsettled: 'Action Required: Unsettled Work Experience',
    dash_action_unsettled_desc: 'You have pending work experiences. Settle the 5% platform commission within 24 hours of job completion to successfully add these experiences to your CV.',

    // Profile Settings
    profile_title: 'My Profile',
    profile_subtitle: 'Manage your SORINA CV and public presence.',
    profile_edit: 'Edit Profile',
    profile_share_cv: 'Share CV',
    profile_preview_cv: 'Preview CV',
    profile_about: 'About Professional',
    profile_skills: 'Verified Skills',
    profile_contact: 'Contact Information',
    profile_phone: 'Phone Number',
    profile_email: 'Email Address',
    profile_location: 'Location',
    profile_sorina_id: 'SORINA ID',
    profile_id_verified: 'National ID Verified',
    profile_skills_verified: 'Skills Assessed',
    profile_background_checked: 'Background Checked',
    profile_references_verified: 'References Audited',
    profile_cv_public: 'CV Public',

    // Share Alerts
    share_copied: 'Copied to Clipboard!',
    share_your_link: 'Your Professional CV Link',

    // Jobs Feed & Client Actions
    jobs_title: 'Browse Active Gigs',
    jobs_create_title: 'Post a New Job',
    jobs_browse_subtitle: 'Find short-term work to build your SORINA CV.',
    jobs_apply_now: 'Apply Now',
    jobs_view_applicants: 'View Applicants',
    jobs_sorina_id_sync: 'SORINA ID',
    jobs_proposed_rate: 'Proposed Rate (RWF)',
    jobs_message: 'Message / Contact Details',
    jobs_post_job: 'Post Job',
    jobs_active_posts: 'Your Posted Jobs',
    jobs_urgency: 'Urgency',
    jobs_budget: 'Budget',

    // Public CV & Modal CV
    cv_title: 'SORINA Verified CV',
    cv_download_pdf: 'Download PDF',
    cv_about_me: 'About Me',
    cv_education: 'Education & Training',
    cv_work_exp: 'Verified Work Experience',
    cv_trust_verify: 'SORINA Trust Verification',
    cv_dynamic_refs: 'References',
    cv_certified: 'This verified CV is generated and certified by the SORINA platform.',
    cv_view_public: 'View Public CV',

    // Call Drawer & Actions
    action_message_worker: 'Message Worker',
    action_call: 'Call',
    action_start_call: 'Start Call',
    action_close: 'Close',
    action_get_in_touch: 'Get In Touch',

    // General Onboarding
    onboard_title: 'Verify Your Identity',
    onboard_desc: 'To build trust on SORINA and start building your professional CV, we need to verify your National ID.',
    onboard_id_num: 'National ID Number *',
    onboard_id_doc: 'Upload ID Document (Image or PDF) *',
    onboard_profession: 'What do you do?',
    onboard_prof_desc: 'Tell us your primary profession and where you are located.',
    onboard_skills: 'Select Your Skills',
    onboard_skills_desc: 'Add skills to your profile. Clients will verify these when you complete jobs for them.',
    onboard_continue: 'Continue →',
    onboard_complete: 'Complete Profile ✓',
    onboard_id_secure: 'Your ID is kept secure and is only used for background verification.',
    onboard_file_attach: 'Drop files to Attach, or browse',
    onboard_file_attached: 'File attached: ',
    onboard_specialization: 'Primary Specialization *',
    onboard_specialization_placeholder: 'e.g. Electrician, Plumber, Cleaner',
    onboard_location: 'Location *',
    onboard_location_placeholder: 'e.g. Kigali, Rwanda',
    onboard_back: 'Back',
    onboard_add_other_skills: 'Add other skills',
    onboard_add_other_skills_placeholder: 'Type a skill and press Enter',
    onboard_add_button: 'Add',
    onboard_submitting: 'Submitting...',

    // Profile Additional
    profile_loading: 'Loading your profile...',
    profile_phone_req: 'Phone number is mandatory.',
    profile_save_fail: 'Failed to save. Please try again.',
    profile_full_name: 'Full Name',
    profile_mandatory: 'Mandatory',
    profile_optional: 'Optional',
    profile_saving: 'Saving...',
    profile_save: 'Save',
    profile_cancel: 'Cancel',
    profile_employer_acct: 'SORINA Employer Account',
    profile_employer_title: 'Employer Profile',
    profile_employer_sub: 'Manage your employer account details.',
    profile_add_specialization: 'Add your specialization',
    profile_add_location: 'Add your location',
    profile_not_added_req: 'Not added (Required)',
    profile_not_added_opt: 'Not added (Optional)',
    profile_trust_desc: 'Based on your verified history and ratings from completed jobs. Settle all platform commissions on time to protect your score!',
    profile_no_skills_yet: 'No skills listed yet.',
    profile_verified_work_history: 'Verified Work History',
    profile_no_work_history: 'No verified work experience recorded.',
    profile_verified_by: 'Verified by',
    profile_skills_placeholder: 'Skills separated by commas (e.g. Masonry, Plumbing)',
    profile_bio_placeholder: 'Tell clients about your work experience...',
    profile_bio_empty: 'Add a bio to tell clients about your background and expert skills!',

    // CV-Specific Additional
    cv_live_preview: 'CV Live Preview',
    cv_verified_pro: 'Verified Pro',
    cv_contact: 'Contact',
    cv_skills: 'Skills',
    cv_languages: 'Languages',
    cv_references: 'References',
    cv_verified_jobs: 'Verified Jobs',
    cv_verified_trade_training: 'Verified Trade Training',
    cv_vocational_cert: 'Vocational Trade Certification',
    cv_vocational_desc: 'Completed specialized vocational courses in trade installations, diagnostics, safety, and equipment testing.',
    cv_verified_job_badge: 'Verified Job',
    cv_member_since: 'Member since',
    cv_about: 'About Me',
    cv_private_alert: 'This professional CV is private',
    cv_not_found_alert: 'Professional CV not found',
    cv_unavailable_alert: 'Verified CV Unavailable',
    cv_unable_retrieve: 'Unable to retrieve worker profile data.',
    cv_back_platform: 'Back to Platform',
    cv_loading_compiling: 'Compiling Verified SORINA CV...',
  }
}

// ─── CONTEXT DEFINITION ────────────────────────────────────────
interface LanguageContextProps {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: keyof typeof translations['en']) => string
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('rw')

  useEffect(() => {
    // Read preference on load, default to rw (Kinyarwanda)
    const stored = localStorage.getItem('sorina_lang') as Language | null
    if (stored === 'rw' || stored === 'en') {
      setLanguageState(stored)
    } else {
      localStorage.setItem('sorina_lang', 'rw')
    }
  }, [])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem('sorina_lang', lang)
  }

  const t = (key: keyof typeof translations['en']): string => {
    const dict = translations[language] || translations['rw']
    return dict[key] || translations['en'][key] || String(key)
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useTranslation() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider')
  }
  return context
}
