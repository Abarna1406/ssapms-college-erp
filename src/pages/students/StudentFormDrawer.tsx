import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter } from "@/components/ui/Drawer";
import { Input, Label, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { useCreateStudent, useUpdateStudent } from "@/hooks/useStudents";
import { useDepartments } from "@/hooks/useDepartments";
import type { Student } from "@/types/student";

const schema = z.object({
  registerNumber: z.string().min(3, "Register number is required"),
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(10, "Enter a valid phone number"),
  departmentId: z.string().min(1, "Select a department"),
  semester: z.coerce.number().min(1).max(8),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  dob: z.string().min(1, "Date of birth is required"),
  bloodGroup: z.string().min(1, "Select blood group"),
  address: z.string().min(5, "Address is required"),
  guardianName: z.string().min(2, "Guardian name is required"),
  guardianPhone: z.string().min(10, "Enter a valid phone number"),
  status: z.enum(["ACTIVE", "INACTIVE", "GRADUATED", "SUSPENDED"]),
});
type FormValues = z.infer<typeof schema>;

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export function StudentFormDrawer({ open, onOpenChange, student }: { open: boolean; onOpenChange: (v: boolean) => void; student: Student | null }) {
  const { data: deptData } = useDepartments({ page: 0, size: 50 });
  const createMutation = useCreateStudent();
  const updateMutation = useUpdateStudent();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { status: "ACTIVE", gender: "MALE", semester: 1 } });

  useEffect(() => {
    if (open) {
      if (student) {
        reset({
          registerNumber: student.registerNumber,
          name: student.name,
          email: student.email,
          phone: student.phone,
          departmentId: student.departmentId,
          semester: student.semester,
          gender: student.gender,
          dob: student.dob?.slice(0, 10),
          bloodGroup: student.bloodGroup,
          address: student.address,
          guardianName: student.guardianName,
          guardianPhone: student.guardianPhone,
          status: student.status,
        });
      } else {
        reset({ registerNumber: "", name: "", email: "", phone: "", departmentId: "", semester: 1, gender: "MALE", dob: "", bloodGroup: "", address: "", guardianName: "", guardianPhone: "", status: "ACTIVE" });
      }
    }
  }, [open, student, reset]);

  const onSubmit = async (values: FormValues) => {
    if (student) {
      await updateMutation.mutateAsync({ id: student.id, payload: values });
    } else {
      await createMutation.mutateAsync(values);
    }
    onOpenChange(false);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-w-lg">
        <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
          <DrawerHeader>
            <DrawerTitle>{student ? "Edit Student" : "Add New Student"}</DrawerTitle>
            <DrawerDescription>{student ? "Update the student's academic and personal details." : "Register a new student to the system."}</DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="space-y-5">
            <fieldset className="space-y-4">
              <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Academic Details</legend>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="registerNumber">Register Number</Label>
                  <Input id="registerNumber" placeholder="CSE2023101" error={errors.registerNumber?.message} {...register("registerNumber")} />
                </div>
                <div>
                  <Label htmlFor="semester">Semester</Label>
                  <Input id="semester" type="number" min={1} max={8} error={errors.semester?.message} {...register("semester")} />
                </div>
              </div>
              <div>
                <Label>Department</Label>
                <Controller
                  control={control}
                  name="departmentId"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                      <SelectContent>
                        {deptData?.content.map((d) => (
                          <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.departmentId && <p className="mt-1.5 text-xs text-destructive">{errors.departmentId.message}</p>}
              </div>
              <div>
                <Label>Status</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ACTIVE">Active</SelectItem>
                        <SelectItem value="INACTIVE">Inactive</SelectItem>
                        <SelectItem value="GRADUATED">Graduated</SelectItem>
                        <SelectItem value="SUSPENDED">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Personal Details</legend>
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Student's full name" error={errors.name?.message} {...register("name")} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="student@college.edu" error={errors.email?.message} {...register("email")} />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" placeholder="9876543210" error={errors.phone?.message} {...register("phone")} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Gender</Label>
                  <Controller
                    control={control}
                    name="gender"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="MALE">Male</SelectItem>
                          <SelectItem value="FEMALE">Female</SelectItem>
                          <SelectItem value="OTHER">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div>
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input id="dob" type="date" error={errors.dob?.message} {...register("dob")} />
                </div>
                <div>
                  <Label>Blood Group</Label>
                  <Controller
                    control={control}
                    name="bloodGroup"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                        <SelectContent>
                          {bloodGroups.map((bg) => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea id="address" placeholder="Full residential address" error={errors.address?.message} {...register("address")} />
              </div>
            </fieldset>

            <fieldset className="space-y-4">
              <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Guardian Details</legend>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="guardianName">Guardian Name</Label>
                  <Input id="guardianName" error={errors.guardianName?.message} {...register("guardianName")} />
                </div>
                <div>
                  <Label htmlFor="guardianPhone">Guardian Phone</Label>
                  <Input id="guardianPhone" error={errors.guardianPhone?.message} {...register("guardianPhone")} />
                </div>
              </div>
            </fieldset>
          </DrawerBody>
          <DrawerFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{student ? "Save Changes" : "Add Student"}</Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
