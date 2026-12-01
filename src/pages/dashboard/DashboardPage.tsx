import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import DashboardPagePerformance from './DashboardPagePerformance';
import DashboardPageOld from './DashboardPageOld';
import { usePermission } from '@/hooks/usePermission';
import { VIEW_DASHBOARD_ANALYTICS } from '@/lib/permissions';
import { BarChart3, Briefcase } from 'lucide-react';

function DashboardPage() {
  const { can: canViewAnalytics } = usePermission();
  const hasAnalyticsPermission = canViewAnalytics(VIEW_DASHBOARD_ANALYTICS);
  
  // If staff user without analytics permission, only show general tab
  const [activeTab, setActiveTab] = useState(
    hasAnalyticsPermission ? 'performance' : 'general'
  );

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="mb-6">
        <TabsTrigger value="general" className="flex items-center gap-2">
          <Briefcase className="h-4 w-4" />
          <span>Manajemen Konten</span>
        </TabsTrigger>
        {hasAnalyticsPermission && (
          <TabsTrigger value="performance" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            <span>Monitoring Kinerja</span>
          </TabsTrigger>
        )}
      </TabsList>

      <TabsContent value="general">
        <DashboardPageOld />
      </TabsContent>

      {hasAnalyticsPermission && (
        <TabsContent value="performance">
          <DashboardPagePerformance />
        </TabsContent>
      )}
    </Tabs>
  );
}

export default DashboardPage;
