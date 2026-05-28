'use client'

import React, { useState } from 'react'
import { Card } from './Card'
import { Button } from './Button'
import { useTranslation } from '@/app/context/LanguageContext'

interface OnboardingModalProps {
  isOpen: boolean
  onComplete: (data: {
    nationalIdNumber: string
    nationalIdDocument: string
    specialization: string
    location: string
    skills: string[]
  }) => Promise<void>
}

const COMMON_SKILLS = [
  'Electrical Wiring', 'Solar Installation', 'Plumbing', 
  'Appliance Repair', 'Carpentry', 'Cleaning', 'Masonry', 
  'Painting', 'Welding', 'IT Support'
]

export function OnboardingModal({ isOpen, onComplete }: OnboardingModalProps) {
  const { t } = useTranslation()
  const [step, setStep] = useState(1)
  const [nationalIdNumber, setNationalIdNumber] = useState('')
  const [nationalIdDocument, setNationalIdDocument] = useState('')
  const [fileName, setFileName] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [location, setLocation] = useState('')
  const [skills, setSkills] = useState<string[]>([])
  const [customSkill, setCustomSkill] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const toggleSkill = (skill: string) => {
    setSkills(prev => 
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    )
  }

  const handleAddCustomSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if (('key' in e && e.key === 'Enter') || e.type === 'click') {
      e.preventDefault()
      if (customSkill.trim() && !skills.includes(customSkill.trim())) {
        setSkills(prev => [...prev, customSkill.trim()])
        setCustomSkill('')
      }
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await onComplete({
        nationalIdNumber,
        nationalIdDocument,
        specialization,
        location,
        skills
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <Card className="w-full max-w-lg bg-white overflow-hidden shadow-2xl relative border-0">
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
          <div 
            className="h-full bg-sorina-accent transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="p-8">
          {step === 1 && (
            <div className="animate-in slide-in-from-right-4 duration-300">
              <div className="w-12 h-12 bg-sorina-accent/10 text-sorina-accent rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                </svg>
              </div>
              <h2 className="text-2xl font-black text-slate-900 mb-2">{t('onboard_title')}</h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                {t('onboard_desc')}
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">{t('onboard_id_num')}</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 1 1990 8 0001234 1 12"
                    value={nationalIdNumber}
                    onChange={e => setNationalIdNumber(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none font-mono text-center tracking-widest"
                  />
                  <p className="text-xs text-slate-400 mt-2">
                    {t('onboard_id_secure')}
                  </p>
                </div>

                {/* File Upload for ID Document */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">{t('onboard_id_doc')}</label>
                  <label className="flex flex-col items-center justify-center w-full h-32 px-4 transition bg-slate-50 border-2 border-slate-200 border-dashed rounded-xl appearance-none cursor-pointer hover:border-sorina-accent focus:outline-none">
                    <span className="flex items-center space-x-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span className="font-medium text-slate-500">
                        {fileName ? <span className="text-sorina-accent font-bold">{t('onboard_file_attached')}{fileName}</span> : t('onboard_file_attach')}
                      </span>
                    </span>
                    <input type="file" name="file_upload" className="hidden" accept="image/*,.pdf" onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) {
                        setFileName(file.name)
                        const reader = new FileReader()
                        reader.onloadend = () => {
                          setNationalIdDocument(reader.result as string)
                        }
                        reader.readAsDataURL(file)
                      }
                    }} />
                  </label>
                </div>
              </div>

              <div className="mt-10 flex gap-3">
                <Button 
                  variant="primary" 
                  className="w-full py-3.5 text-lg" 
                  onClick={() => setStep(2)}
                  disabled={nationalIdNumber.length < 16 || !nationalIdDocument}
                >
                  {t('onboard_continue')}
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in slide-in-from-right-4 duration-300">
              <div className="w-12 h-12 bg-sorina-accent/10 text-sorina-accent rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-2xl font-black text-slate-900 mb-2">{t('onboard_profession')}</h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                {t('onboard_prof_desc')}
              </p>

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">{t('onboard_specialization')}</label>
                  <input 
                    type="text" 
                    placeholder={t('onboard_specialization_placeholder')}
                    value={specialization}
                    onChange={e => setSpecialization(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">{t('onboard_location')}</label>
                  <input 
                    type="text" 
                    placeholder={t('onboard_location_placeholder')}
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none"
                  />
                </div>
              </div>

              <div className="mt-10 flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="px-6">
                  {t('onboard_back')}
                </Button>
                <Button 
                  variant="primary" 
                  className="flex-1 py-3.5" 
                  onClick={() => setStep(3)}
                  disabled={!specialization.trim() || !location.trim()}
                >
                  {t('onboard_continue')}
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in slide-in-from-right-4 duration-300">
              <div className="w-12 h-12 bg-sorina-accent/10 text-sorina-accent rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h2 className="text-2xl font-black text-slate-900 mb-2">{t('onboard_skills')}</h2>
              <p className="text-slate-500 mb-6 leading-relaxed">
                {t('onboard_skills_desc')}
              </p>

              <div className="flex flex-wrap gap-2 mb-6">
                {COMMON_SKILLS.map(skill => {
                  const isSelected = skills.includes(skill)
                  return (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`px-4 py-2 rounded-full text-sm font-bold transition-all border-2 ${
                        isSelected 
                          ? 'border-sorina-accent bg-sorina-accent/10 text-sorina-accent' 
                          : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}{skill}
                    </button>
                  )
                })}
              </div>

              {/* Added Skills specific tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                 {skills.filter(s => !COMMON_SKILLS.includes(s)).map(skill => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className="px-4 py-2 rounded-full text-sm font-bold transition-all border-2 border-sorina-accent bg-sorina-accent/10 text-sorina-accent"
                    >
                      ✓ {skill}
                    </button>
                 ))}
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">{t('onboard_add_other_skills')}</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder={t('onboard_add_other_skills_placeholder')}
                    value={customSkill}
                    onChange={e => setCustomSkill(e.target.value)}
                    onKeyDown={handleAddCustomSkill}
                    className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sorina-accent outline-none"
                  />
                  <Button variant="outline" onClick={handleAddCustomSkill}>{t('onboard_add_button')}</Button>
                </div>
              </div>

              <div className="mt-10 flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="px-6" disabled={loading}>
                  {t('onboard_back')}
                </Button>
                <Button 
                  variant="primary" 
                  className="flex-1 py-3.5" 
                  onClick={handleSubmit}
                  disabled={skills.length === 0 || loading}
                >
                  {loading ? t('onboard_submitting') : t('onboard_complete')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}

