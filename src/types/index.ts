export interface User {
  id: number;
  fullName: string;
  email: string;
  role: string;
  teamId?: number;
  isActive: boolean;
}

export interface AuthResponse {
  token: string;
  fullName: string;
  email: string;
  role: string;
  id: number;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  assignedUserName: string;
  assignedUserId: number;
  priority: string;
  complexity: string;
  estimatedHours: number;
  weight: number;
  startDate: string;
  dueDate: string;
  status: string;
  isAcknowledged: boolean;
  createdAt: string;
}

export interface MemberWorkload {
  userId: number;
  fullName: string;
  email: string;
  totalTasks: number;
  totalHours: number;
  totalWeight: number;
  status: string;
  tasks: Task[];
}

export interface Dashboard {
  members: MemberWorkload[];
  totalTasks: number;
  totalWeight: number;
  overloadedCount: number;
  availableCount: number;
}

export interface Notification {
  id: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ChangeRequest {
  id: number;
  taskId: number;
  taskTitle: string;
  requestedByName: string;
  type: string;
  oldValue: string;
  newValue: string;
  status: string;
  createdAt: string;
}
export interface WeeklyWorkloadDto {
  week: string;
  totalWeight: number;
  totalTasks: number;
}

export interface MemberProductivityDto {
  fullName: string;
  tasksCompleted: number;
  totalTasksAssigned: number;
  totalWeight: number;
  completionRate: number;
}

export interface AnalyticsDto {
  weeklyTrends: WeeklyWorkloadDto[];
  memberProductivity: MemberProductivityDto[];
  totalTasksCompleted: number;
  averageCompletionWeight: number;
}