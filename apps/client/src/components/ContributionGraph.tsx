import ActivityCalendar from "react-activity-calendar";
import { useContributionData } from "@/hooks/useContributionData.js";

const THEME = {
  light: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
  dark: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
};

export function ContributionGraph() {
  const data = useContributionData();

  return (
    <div className="contribution-graph">
      <div className="contribution-graph__title">Activity</div>
      <ActivityCalendar
        data={data}
        theme={THEME}
        colorScheme="dark"
        hideColorLegend={false}
        hideMonthLabels={false}
        hideTotalCount={false}
        labels={{
          totalCount: "{{count}} entries in the past year",
        }}
      />
    </div>
  );
}
