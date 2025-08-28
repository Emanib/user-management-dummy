// example inside a Next.js page
"use client"
import { useSession, signIn, signOut,  } from "next-auth/react";
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const { data: session, status } = useSession();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(false);

  console.log(session,"session token ")
    const [error, setError] = useState(null);
  const router = useRouter();
useEffect(() => {
    if (session?.error === "RefreshAccessTokenError") {
      signOut();
    }
  }, [session]);
    const fetchProfile = async () => {
        // Reset state before making a new request
        setProfileData(null);
        setError(null);
        setLoading(true);

        // Check if the user is authenticated and has an access token
        if (!session || !session.accessToken) {
            // setError("You are not authenticated or the access token is missing.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch('http://localhost:3001/auth/profile', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // 🔑 Add the Authorization header here
                    'Authorization': `Bearer ${session.accessToken}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setProfileData(data);
            } else {
                // Handle unauthorized or other errors
                console.error('Failed to fetch profile:', response.statusText);
                // setError(`Failed to fetch profile: ${response.statusText}`);
            }
        } catch (err) {
            console.error('Network error:', err);
            // setError('Network error. Could not connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    if (status === 'loading') {
        return <div>Session loading...</div>;
    }

    // if (status === 'unauthenticated') {
    //     return <div>Please log in to see your profile.</div>;
    // }
      const handleLogout = async () => {
    // 🔑 1. End the NextAuth.js session without immediate redirect
    await signOut({ redirect: false });

    // 🔑 2. Redirect to Keycloak's end session endpoint
    const endSessionUrl = `http://localhost:8080/realms/eman/protocol/openid-connect/logout?id_token_hint=${session?.idToken}&post_logout_redirect_uri=${encodeURIComponent(window.location.origin)}`;

    router.push(endSessionUrl);
  };

  return (
    <main style={{ padding: 24 }}>
<h1>Next.js ↔ Keycloak ↔ NestJS</h1>
{!session ? (
<button onClick={() => signIn()}>Login with Keycloak</button>
) : (
<>
<div>Hi {session.user?.name}</div>
<button onClick={ fetchProfile} className="cursor">Call profile</button>
<button onClick={handleLogout}>Logout</button>
</>
)}
</main>
  );
}
