import { createBrowserRouter, Link } from "react-router";
import StatusScreen from "./components/StatusScreen";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import GuestOnly from "./features/auth/components/GuestOnly";
import Protected from "./features/auth/components/Protected";
import Home from "./features/interview/pages/Home";
import Interview from "./features/interview/pages/Interview";


export const router = createBrowserRouter([
    {
        element: <GuestOnly />,
        children: [
            { path: "/login", element: <Login /> },
            { path: "/register", element: <Register /> }
        ]
    },
    {
        element: <Protected />,
        children: [
            { path: "/", element: <Home /> },
            { path: "/interview/:interviewId", element: <Interview /> }
        ]
    },
    {
        path: "*",
        element: <StatusScreen message="Page not found"><Link to="/">Go home</Link></StatusScreen>
    }
])
