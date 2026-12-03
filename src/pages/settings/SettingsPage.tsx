import { useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { Building2, Calendar, Bell, Mail, Palette, Globe, Save } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { Switch } from "@/components/ui/Switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

const tabs = [
  { v: "college", l: "College Profile", icon: Building2 },
  { v: "academic", l: "Academic Year", icon: Calendar },
  { v: "notifications", l: "Notifications", icon: Bell },
  { v: "email", l: "Email", icon: Mail },
  { v: "theme", l: "Theme", icon: Palette },
  { v: "language", l: "Language", icon: Globe },
];

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [notif, setNotif] = useState({ email: true, sms: false, push: true, weeklyDigest: true });

  const save = () => toast.success("Settings saved successfully.");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Configure institution-wide preferences and system behavior.</p>
      </div>

      <Tabs.Root defaultValue="college" orientation="vertical" className="flex flex-col gap-5 lg:flex-row">
        <Tabs.List className="flex shrink-0 gap-1 overflow-x-auto lg:w-56 lg:flex-col">
          {tabs.map((t) => (
            <Tabs.Trigger
              key={t.v}
              value={t.v}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted",
                "data-[state=active]:bg-primary-50 data-[state=active]:text-primary-700"
              )}
            >
              <t.icon className="h-4 w-4" /> {t.l}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <div className="flex-1">
          <Tabs.Content value="college">
            <Card>
              <CardHeader><CardTitle>College Profile</CardTitle><CardDescription>Basic information displayed across reports and documents.</CardDescription></CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div><Label>College Name</Label><Input defaultValue="Rajarambapu Institute of Technology" /></div>
                <div><Label>Affiliation</Label><Input defaultValue="Anna University" /></div>
                <div><Label>Contact Email</Label><Input defaultValue="registrar@college.edu" /></div>
                <div><Label>Contact Phone</Label><Input defaultValue="+91 44 2345 6789" /></div>
                <div className="sm:col-span-2"><Label>Address</Label><Input defaultValue="Sardar Patel Road, Guindy, Chennai - 600025" /></div>
              </CardContent>
            </Card>
          </Tabs.Content>

          <Tabs.Content value="academic">
            <Card>
              <CardHeader><CardTitle>Academic Year & Semester</CardTitle><CardDescription>Configure the active academic cycle.</CardDescription></CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <Label>Current Academic Year</Label>
                  <Select defaultValue="2025-26"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="2025-26">2025 – 2026</SelectItem><SelectItem value="2024-25">2024 – 2025</SelectItem></SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Active Semester</Label>
                  <Select defaultValue="odd"><SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="odd">Odd Semester</SelectItem><SelectItem value="even">Even Semester</SelectItem></SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </Tabs.Content>

          <Tabs.Content value="notifications">
            <Card>
              <CardHeader><CardTitle>Notification Preferences</CardTitle><CardDescription>Choose how you'd like to be notified about activity.</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                {[
                  { key: "email" as const, label: "Email notifications", desc: "Get notified via email for important updates" },
                  { key: "sms" as const, label: "SMS alerts", desc: "Critical alerts sent via SMS to your registered number" },
                  { key: "push" as const, label: "Push notifications", desc: "Browser push notifications for real-time updates" },
                  { key: "weeklyDigest" as const, label: "Weekly digest", desc: "A weekly summary of attendance & performance" },
                ].map((n) => (
                  <div key={n.key} className="flex items-center justify-between rounded-lg border border-border p-3.5">
                    <div>
                      <p className="text-sm font-medium">{n.label}</p>
                      <p className="text-xs text-muted-foreground">{n.desc}</p>
                    </div>
                    <Switch checked={notif[n.key]} onCheckedChange={(v) => setNotif((s) => ({ ...s, [n.key]: v }))} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </Tabs.Content>

          <Tabs.Content value="email">
            <Card>
              <CardHeader><CardTitle>Email Configuration (SMTP)</CardTitle><CardDescription>Used for OTPs, password resets and report delivery.</CardDescription></CardHeader>
              <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div><Label>SMTP Host</Label><Input placeholder="smtp.college.edu" /></div>
                <div><Label>SMTP Port</Label><Input placeholder="587" /></div>
                <div><Label>Sender Email</Label><Input placeholder="no-reply@college.edu" /></div>
                <div><Label>Sender Name</Label><Input placeholder="SSAPMS Notifications" /></div>
              </CardContent>
            </Card>
          </Tabs.Content>

          <Tabs.Content value="theme">
            <Card>
              <CardHeader><CardTitle>Theme</CardTitle><CardDescription>Choose your preferred interface appearance.</CardDescription></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {(["light", "dark"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={cn("rounded-xl border-2 p-4 text-left transition-colors", theme === t ? "border-primary-500" : "border-border hover:border-primary-200")}
                  >
                    <div className={cn("mb-3 h-16 rounded-lg", t === "light" ? "bg-gradient-to-br from-slate-50 to-slate-200" : "bg-gradient-to-br from-slate-800 to-slate-950")} />
                    <p className="text-sm font-medium capitalize">{t} mode</p>
                  </button>
                ))}
              </CardContent>
            </Card>
          </Tabs.Content>

          <Tabs.Content value="language">
            <Card>
              <CardHeader><CardTitle>Language</CardTitle><CardDescription>Set the default display language.</CardDescription></CardHeader>
              <CardContent>
                <Select defaultValue="en"><SelectTrigger className="max-w-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ta">தமிழ் (Tamil)</SelectItem>
                    <SelectItem value="hi">हिन्दी (Hindi)</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </Tabs.Content>

          <div className="mt-5 flex justify-end">
            <Button onClick={save}><Save className="h-4 w-4" /> Save Changes</Button>
          </div>
        </div>
      </Tabs.Root>
    </div>
  );
}
