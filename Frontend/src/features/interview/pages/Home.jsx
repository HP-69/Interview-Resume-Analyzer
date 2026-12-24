import { useState } from 'react'
import "../style/home.scss"
import { useNavigate } from 'react-router'
import { getErrorMessage } from '../../../lib/api'
import RecentReports from '../components/RecentReports'
import ResumeDropzone from '../components/ResumeDropzone'
import { generateInterviewReport } from '../services/interview.api'

const MAX_LENGTH = 5000 // same limit as the API

const Home = () => {

    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ resumeFile, setResumeFile ] = useState(null)
    const [ generating, setGenerating ] = useState(false)
    const [ error, setError ] = useState("")

    const navigate = useNavigate()

    const canGenerate = Boolean(jobDescription.trim() && (resumeFile || selfDescription.trim()))

    const handleGenerateReport = async (e) => {
        e.preventDefault()
        setError("")
        setGenerating(true)

        try {
            const { interviewReport } = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            navigate(`/interview/${interviewReport._id}`)
        } catch (err) {
            setError(await getErrorMessage(err))
            setGenerating(false)
        }
    }

    return (
        <main className='home-page'>

            {/* Page Header */}
            <header className='page-header'>
                <h1>Create Your Custom <span className='highlight'>Interview Plan</span></h1>
                <p>Let our AI analyze the job requirements and your unique profile to build a winning strategy.</p>
            </header>

            {/* Main Card */}
            <form className='interview-card' onSubmit={handleGenerateReport}>
                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
                            </span>
                            <h2><label htmlFor='jobDescription'>Target Job Description</label></h2>
                            <span className='badge badge--required'>Required</span>
                        </div>
                        <textarea
                            id='jobDescription'
                            name='jobDescription'
                            value={jobDescription}
                            onChange={(e) => { setJobDescription(e.target.value) }}
                            required
                            className='panel__textarea'
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                            maxLength={MAX_LENGTH}
                        />
                        <div className='char-counter'>{jobDescription.length} / {MAX_LENGTH} chars</div>
                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>
                        <div className='panel__header'>
                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                            </span>
                            <h2>Your Profile</h2>
                        </div>

                        {/* Upload Resume */}
                        <ResumeDropzone file={resumeFile} onChange={setResumeFile} />

                        {/* OR Divider */}
                        <div className='or-divider'><span>AND / OR</span></div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>
                            <label className='section-label' htmlFor='selfDescription'>Quick Self-Description</label>
                            <textarea
                                value={selfDescription}
                                onChange={(e) => { setSelfDescription(e.target.value) }}
                                maxLength={MAX_LENGTH}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                            />
                        </div>

                        {/* Info Box */}
                        <div className='info-box'>
                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" /><line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" /></svg>
                            </span>
                            <p>Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.</p>
                        </div>
                    </div>
                </div>

                {/* Card Footer */}
                <div className='interview-card__footer'>
                    {error
                        ? <p className='form-error' role='alert'>{error}</p>
                        : <span className='footer-info' role='status'>{generating ? 'Building your plan. This can take up to a minute...' : <>AI-Powered Strategy Generation &bull; Approx 30s</>}</span>}
                    <button
                        type='submit'
                        disabled={generating || !canGenerate}
                        className='generate-btn'>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" /></svg>
                        {generating ? 'Generating...' : 'Generate My Interview Strategy'}
                    </button>
                </div>
            </form>

            <RecentReports />
        </main>
    )
}

export default Home
