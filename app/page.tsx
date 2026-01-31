"use client";

import React, { useState, useEffect } from 'react';
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Listen for auth state changes (persists login on refresh)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const idToken = await user.getIdToken();
        setToken(idToken);
      } else {
        setToken(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleAuth = async (type: "login" | "signup") => {
    setIsLoading(true);
    try {
      let userCredential;
      if (type === "login") {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
      }
      const idToken = await userCredential.user.getIdToken();
      setToken(idToken);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => signOut(auth);

  // VIEW 1: TOKEN DASHBOARD (Shown when logged in)
  if (token) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-slate-50 p-4">
        <Card className="w-full max-w-2xl shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-green-600">Authenticated!</CardTitle>
            <CardDescription>You are logged in. Here is your Bearer Token for backend testing:</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-slate-900 text-slate-50 rounded-md border border-slate-700">
              <code className="text-[10px] sm:text-xs break-all leading-relaxed font-mono">
                {token}
              </code>
            </div>
          </CardContent>
          <CardFooter className="flex gap-4">
            <Button className="flex-1" variant="outline" onClick={() => {
              navigator.clipboard.writeText(token);
              alert("Token copied to clipboard!");
            }}>
              Copy Token
            </Button>
            <Button variant="destructive" onClick={handleLogout}>
              Logout
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // VIEW 2: AUTH FORMS (Shown when logged out)
  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-50 p-4">
      <Tabs defaultValue="login" className="w-full max-w-[400px]">
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="login">Login</TabsTrigger>
          <TabsTrigger value="signup">Sign Up</TabsTrigger>
        </TabsList>

        {/* LOGIN TAB */}
        <TabsContent value="login">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Welcome Back</CardTitle>
              <CardDescription>Login to generate your access token.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="name@example.com" onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" onChange={(e) => setPassword(e.target.value)} />
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" disabled={isLoading} onClick={() => handleAuth("login")}>
                {isLoading ? "Authenticating..." : "Sign In"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* SIGNUP TAB */}
        <TabsContent value="signup">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>Create Account</CardTitle>
              <CardDescription>Enter your details to create a new user.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <Input id="signup-email" type="email" placeholder="name@example.com" onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <Input id="signup-password" type="password" placeholder="At least 6 characters" onChange={(e) => setPassword(e.target.value)} />
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant="secondary" disabled={isLoading} onClick={() => handleAuth("signup")}>
                {isLoading ? "Creating Account..." : "Register"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}