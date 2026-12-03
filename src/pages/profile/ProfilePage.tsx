import { useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { useDropzone } from "react-dropzone";
import { Camera, Save, Lock, Clock, Mail, Phone, Building2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Label } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/context/AuthContext";
import { cn, formatDate } from "@/lib/utils";

export default function ProfilePage() {
  const { user } = useAuth();
  const [preview, setPreview] = useState<string | undefined>(user?.avatarUrl);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [".png", ".jpg", ".jpeg"] },
    maxFiles: 1,
    onDrop: (files) => {
      if (files[0]) {
        setPreview(URL.createObjectURL(files[0]));
        toast.success("Profile picture updated.");
      }
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold">My Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your personal information and account security.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="p-6 text-center lg:col-span-1">
          <div {...getRootProps()} className={cn("group relative mx-auto flex h-28 w-28 cursor-pointer items-center justify-center rounded-full", isDragActive && "ring-4 ring-primary-200")}>
            <input {...getInputProps()} />
            <Avatar src={preview} name={user?.name || "User"} size={112} />
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
              <Camera className="h-6 w-6 text-white" />
            </div>
          </div>
          <p className="mt-4 font-display text-lg font-bold">{user?.name}</p>
          <p className="text-sm text-muted-foreground">{user?.designation || user?.role}</p>
          <div className="mt-4 space-y-2 border-t border-border pt-4 text-left text-sm">
            <p className="flex items-center gap-2.5 text-muted-foreground"><Mail className="h-3.5 w-3.5" /> {user?.email}</p>
            <p className="flex items-center gap-2.5 text-muted-foreground"><Building2 className="h-3.5 w-3.5" /> {user?.department || "—"}</p>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <Tabs.Root defaultValue="details">
            <Tabs.List className="flex gap-1 border-b border-border">
              {[{ v: "details", l: "Edit Profile" }, { v: "security", l: "Change Password" }, { v: "activity", l: "Activity Timeline" }].map((t) => (
                <Tabs.Trigger key={t.v} value={t.v} className="rounded-t-lg px-4 py-2.5 text-sm font-medium text-muted-foreground data-[state=active]:border-b-2 data-[state=active]:border-primary-600 data-[state=active]:text-primary-600">
                  {t.l}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            <Tabs.Content value="details" className="pt-5">
              <Card>
                <CardHeader><CardTitle>Personal Information</CardTitle><CardDescription>Update your profile details.</CardDescription></CardHeader>
                <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div><Label>Full Name</Label><Input defaultValue={user?.name} /></div>
                  <div><Label>Email</Label><Input defaultValue={user?.email} icon={<Mail className="h-4 w-4" />} /></div>
                  <div><Label>Phone</Label><Input placeholder="+91 98765 43210" icon={<Phone className="h-4 w-4" />} /></div>
                  <div><Label>Designation</Label><Input defaultValue={user?.designation} /></div>
                  <div className="sm:col-span-2 flex justify-end"><Button onClick={() => toast.success("Profile updated successfully.")}><Save className="h-4 w-4" /> Save Changes</Button></div>
                </CardContent>
              </Card>
            </Tabs.Content>

            <Tabs.Content value="security" className="pt-5">
              <Card>
                <CardHeader><CardTitle>Change Password</CardTitle><CardDescription>Choose a strong, unique password.</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                  <div><Label>Current Password</Label><Input type="password" icon={<Lock className="h-4 w-4" />} /></div>
                  <div><Label>New Password</Label><Input type="password" icon={<Lock className="h-4 w-4" />} /></div>
                  <div><Label>Confirm New Password</Label><Input type="password" icon={<Lock className="h-4 w-4" />} /></div>
                  <div className="flex justify-end"><Button onClick={() => toast.success("Password changed successfully.")}>Update Password</Button></div>
                </CardContent>
              </Card>
            </Tabs.Content>

            <Tabs.Content value="activity" className="pt-5">
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Clock className="h-4 w-4" /> Activity Timeline</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  {["Signed in from Chrome on Windows", "Updated department details for CSE", "Published Internal Assessment II results", "Changed account password"].map((t, i) => (
                    <div key={i} className="flex gap-3 border-l-2 border-primary-200 pl-4">
                      <div>
                        <p className="text-sm">{t}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(new Date(Date.now() - i * 86400000))}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </Tabs.Content>
          </Tabs.Root>
        </div>
      </div>
    </div>
  );
}
