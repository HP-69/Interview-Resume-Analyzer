/** Full page message for loading and error states. */
const StatusScreen = ({ message, isError = false, children }) => (
    <main className='status-screen' role={isError ? 'alert' : 'status'}>
        <h1>{message}</h1>
        {children}
    </main>
)

export default StatusScreen
