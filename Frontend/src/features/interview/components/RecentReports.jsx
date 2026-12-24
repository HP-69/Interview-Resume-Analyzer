import { useState } from 'react'
import { Link } from 'react-router'
import { useReports } from '../hooks/useReports'
import { getScoreLevel } from '../score'

const ReportItem = ({ report, onDelete }) => {
    const [ confirming, setConfirming ] = useState(false)
    const [ deleting, setDeleting ] = useState(false)

    const handleDelete = async () => {
        setDeleting(true)
        await onDelete(report._id)
        // Only reached with the item still on screen when deleting failed.
        setDeleting(false)
        setConfirming(false)
    }

    return (
        <li className='report-item'>
            <Link className='report-item__link' to={`/interview/${report._id}`}>
                <h3>{report.title}</h3>
                <p className='report-meta'>Generated on {new Date(report.createdAt).toLocaleDateString()}</p>
                <p className={`report-item__score ${getScoreLevel(report.matchScore).className}`}>Match Score: {report.matchScore}%</p>
            </Link>
            {confirming ? (
                <div className='report-item__actions'>
                    <button type='button' className='link-button link-button--danger' disabled={deleting} onClick={handleDelete}>
                        {deleting ? 'Deleting...' : 'Delete permanently'}
                    </button>
                    <button type='button' className='link-button' disabled={deleting} onClick={() => setConfirming(false)}>Cancel</button>
                </div>
            ) : (
                <div className='report-item__actions'>
                    <button type='button' className='link-button' aria-label={`Delete ${report.title}`} onClick={() => setConfirming(true)}>Delete</button>
                </div>
            )}
        </li>
    )
}

const RecentReports = () => {
    const { reports, error, removeReport } = useReports()

    if (reports.length === 0 && !error) return null

    return (
        <section className='recent-reports'>
            <h2>My Recent Interview Plans</h2>
            {error && <p className='form-error' role='alert'>{error}</p>}
            <ul className='reports-list'>
                {reports.map(report => (
                    <ReportItem key={report._id} report={report} onDelete={removeReport} />
                ))}
            </ul>
        </section>
    )
}

export default RecentReports
