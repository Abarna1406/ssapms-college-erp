import { CalendarClock } from "lucide-react";
import { ModuleComingSoon } from "@/pages/shared/ModuleComingSoon";

export default function TimetablePage() {
  return (
    <ModuleComingSoon
      icon={CalendarClock}
      title="Timetable"
      description="Weekly timetable builder with drag-and-drop faculty & room allocation."
      features={["Drag-and-drop weekly grid", "Faculty allocation", "Room allocation", "Automatic conflict detection"]}
    />
  );
}
