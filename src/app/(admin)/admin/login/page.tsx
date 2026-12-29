import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Bumble Nook Admin</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">Login form placeholder.</CardContent>
      </Card>
    </main>
  );
}
