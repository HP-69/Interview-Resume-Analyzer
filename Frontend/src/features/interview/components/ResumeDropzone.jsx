import { useRef, useState } from 'react'

const MAX_SIZE = 5 * 1024 * 1024 // 5MB, same limit as the API

const validate = (file) => {
    if (!/\.(pdf|docx)$/i.test(file.name)) return 'Resume must be a PDF or DOCX file.'
    if (file.size > MAX_SIZE) return 'Resume must be 5MB or smaller.'
    return ''
}

const ResumeDropzone = ({ file, onChange }) => {
    const inputRef = useRef(null)
    const [ dragging, setDragging ] = useState(false)
    const [ error, setError ] = useState('')

    const selectFile = (selected) => {
        if (!selected) return

        const problem = validate(selected)
        setError(problem)
        onChange(problem ? null : selected)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setDragging(false)
        selectFile(e.dataTransfer.files[ 0 ])
    }

    return (
        <div className='upload-section'>
            <span className='section-label'>
                Upload Resume
                <span className='badge badge--best'>Best Results</span>
            </span>
            <label
                className={`dropzone ${dragging ? 'dropzone--active' : ''}`}
                htmlFor='resume'
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
            >
                <span className='dropzone__icon'>
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" /></svg>
                </span>
                <span className='dropzone__title'>{file ? file.name : 'Click to upload or drag & drop'}</span>
                <span className='dropzone__subtitle'>{file ? 'Click or drop to replace' : 'PDF or DOCX (Max 5MB)'}</span>
                <input
                    ref={inputRef}
                    className='visually-hidden'
                    type='file' id='resume' name='resume' accept='.pdf,.docx'
                    onChange={(e) => {
                        selectFile(e.target.files[ 0 ])
                        // Lets the same file be picked again after it was removed.
                        e.target.value = ''
                    }}
                />
            </label>
            {file && (
                <button type='button' className='link-button' onClick={() => { onChange(null); inputRef.current.focus() }}>
                    Remove file
                </button>
            )}
            {error && <p className='form-error' role='alert'>{error}</p>}
        </div>
    )
}

export default ResumeDropzone
