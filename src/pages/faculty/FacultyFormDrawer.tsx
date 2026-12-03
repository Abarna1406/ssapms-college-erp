import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter } from "@/components/ui/Drawer";
import { Input, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/Select";
import { useCreateFaculty, useUpdateFaculty } from "@/hooks/useFaculty";
import { useDepartments } from "@/hooks/useDepartments";
import type { Faculty } from "@/types/faculty";

const schema = z.object({
  employeeId: z.string().min(2, "Employee ID is required"),
  name: z.string().min(2, "Full name is required"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(10, "Enter a valid phone number"),
  departmentId: z.string().min(1, "Select a department"),
  designation: z.string().min(2, "Designation is required"),
  qualification: z.string().min(2, "Qualification is required"),
  experienceYears: z.coerce.number().min(0).max(50),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});
type FormValues = z.infer<typeof schema>;

const designations = ["Assistant Professor", "Associate Professor", "Professor", "HOD", "Lab Instructor"];

export function FacultyFormDrawer({ open, onOpenChange, faculty }: { open: boolean; onOpenChange: (v: boolean) => void; faculty: Faculty | null }) {
  const { data: deptData } = useDepartments({ page: 0, size: 50 });
  const createMutation = useCreateFaculty();
  const updateMutation = useUpdateFaculty();

  const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { status: "ACTIVE" },
  });

  useEffect(() => {
    if (open) {
      if (faculty) {
        reset({
          employeeId: faculty.employeeId, name: faculty.name, email: faculty.email, phone: faculty.phone,
          departmentId: faculty.departmentId, designation: faculty.designation, qualification: faculty.qualification,
          experienceYears: faculty.experienceYears, status: faculty.status,
        });
      } else {
        reset({ employeeId: "", name: "", email: "", phone: "", departmentId: "", designation: "", qualification: "", experienceYears: 0, status: "ACTIVE" });
      }
    }
  }, [open, faculty, reset]);

  const onSubmit = async (values: FormValues) => {
    if (faculty) await updateMutation.mutateAsync({ id: faculty.id, payload: values });
    else await createMutation.mutateAsync(values);
    onOpenChange(false);
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex h-full flex-col">
          <DrawerHeader>
            <DrawerTitle>{faculty ? "Edit Faculty Member" : "Add New Faculty Member"}</DrawerTitle>
            <DrawerDescription>{faculty ? "Update faculty details below." : "Register a new faculty member."}</DrawerDescription>
          </DrawerHeader>
          <DrawerBody className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input id="employeeId" placeholder="EMP1042" error={errors.employeeId?.message} {...register("employeeId")} />
              </div>
              <div>
                <Label htmlFor="experienceYears">Experience (yrs)</Label>
                <Input id="experienceYears" type="number" error={errors.experienceYears?.message} {...register("experienceYears")} />
              </div>
            </div>
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="Dr. Full Name" error={errors.name?.message} {...register("name")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" error={errors.email?.message} {...register("email")} />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" error={errors.phone?.message} {...register("phone")} />
              </div>
            </div>
            <div>
              <Label>Department</Label>
              <Controller control={control} name="departmentId" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>{deptData?.content.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              )} />
              {errors.departmentId && <p className="mt-1.5 text-xs text-destructive">{errors.departmentId.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Designation</Label>
                <Controller control={control} name="designation" render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{designations.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                  </Select>
                )} />
              </div>
              <div>
                <Label htmlFor="qualification">Qualification</Label>
                <Input id="qualification" placeholder="Ph.D" error={errors.qualification?.message} {...register("qualification")} />
              </div>
            </div>
            <div>
              <Label>Status</Label>
              <Controller control={control} name="status" render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              )} />
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={isSubmitting}>{faculty ? "Save Changes" : "Add Faculty"}</Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
