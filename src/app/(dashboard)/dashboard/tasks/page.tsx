'use client';

import { useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Badge,
  PageHeader,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui';
import { cn } from '@/lib/cn';

type Priority = 'high' | 'medium' | 'low';
type Status = 'pending' | 'in_progress' | 'completed';

interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  category: string;
  status: Status;
  assignedTo: string;
}

const tasks: Task[] = [
  {
    id: 'task-1',
    title: 'Review case documentation for CASE-001',
    description: 'Review and approve the intake documentation submitted by Dr. Smith',
    dueDate: 'Today',
    priority: 'high',
    category: 'Cases',
    status: 'pending',
    assignedTo: 'Me',
  },
  {
    id: 'task-2',
    title: 'Follow up with employee John Doe',
    description: 'Check on satisfaction after third session',
    dueDate: 'Today',
    priority: 'medium',
    category: 'Cases',
    status: 'pending',
    assignedTo: 'Me',
  },
  {
    id: 'task-3',
    title: 'Schedule initial assessment for CASE-004',
    description: 'Contact provider to schedule first session',
    dueDate: 'Tomorrow',
    priority: 'high',
    category: 'Scheduling',
    status: 'pending',
    assignedTo: 'Me',
  },
  {
    id: 'task-4',
    title: 'Verify provider credentials - Dr. Williams',
    description: 'License renewal verification due',
    dueDate: 'Jan 30, 2024',
    priority: 'medium',
    category: 'Providers',
    status: 'in_progress',
    assignedTo: 'Me',
  },
  {
    id: 'task-5',
    title: 'Send monthly utilization report',
    description: 'Prepare and send report to Acme Corporation HR',
    dueDate: 'Jan 31, 2024',
    priority: 'low',
    category: 'Reports',
    status: 'pending',
    assignedTo: 'Me',
  },
  {
    id: 'task-6',
    title: 'Update contract terms for Globex Industries',
    description: 'Contract renewal with updated pricing',
    dueDate: 'Feb 1, 2024',
    priority: 'medium',
    category: 'Accounts',
    status: 'pending',
    assignedTo: 'Me',
  },
  {
    id: 'task-7',
    title: 'Complete training module',
    description: 'Annual compliance training - HIPAA refresher',
    dueDate: 'Feb 15, 2024',
    priority: 'low',
    category: 'Training',
    status: 'pending',
    assignedTo: 'Me',
  },
];

const priorityConfig: Record<
  Priority,
  { label: string; variant: 'danger' | 'warning' | 'secondary' }
> = {
  high: { label: 'High', variant: 'danger' },
  medium: { label: 'Medium', variant: 'warning' },
  low: { label: 'Low', variant: 'secondary' },
};

const statusConfig: Record<Status, { label: string; variant: 'secondary' | 'info' | 'success' }> = {
  pending: { label: 'Pending', variant: 'secondary' },
  in_progress: { label: 'In Progress', variant: 'info' },
  completed: { label: 'Completed', variant: 'success' },
};

const filters = ['All', 'Today', 'This Week', 'Overdue'];
const categories = ['All', 'Cases', 'Scheduling', 'Providers', 'Reports', 'Accounts', 'Training'];

export default function TasksPage() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeCategory, setActiveCategory] = useState('All');
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [taskList, setTaskList] = useState<Task[]>(tasks);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as Priority,
    category: 'Cases',
    dueDate: 'Today',
  });

  const handleAddTask = () => {
    if (!newTask.title.trim()) return;

    const task: Task = {
      id: `task-${Date.now()}`,
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      category: newTask.category,
      dueDate: newTask.dueDate,
      status: 'pending',
      assignedTo: 'Me',
    };

    setTaskList((prev) => [task, ...prev]);
    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      category: 'Cases',
      dueDate: 'Today',
    });
    setIsAddModalOpen(false);
  };

  const toggleTask = (taskId: string) => {
    setCompletedTasks((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId],
    );
  };

  const filteredTasks = taskList.filter((task) => {
    if (activeCategory !== 'All' && task.category !== activeCategory) return false;
    if (activeFilter === 'Today' && task.dueDate !== 'Today') return false;
    if (activeFilter === 'This Week' && !['Today', 'Tomorrow'].includes(task.dueDate)) return false;
    return true;
  });

  const pendingCount = taskList.filter((t) => !completedTasks.includes(t.id)).length;
  const todayCount = taskList.filter(
    (t) => t.dueDate === 'Today' && !completedTasks.includes(t.id),
  ).length;
  const highPriorityCount = taskList.filter(
    (t) => t.priority === 'high' && !completedTasks.includes(t.id),
  ).length;

  return (
    <div className="space-y-8">
      <PageHeader
        title="My Tasks"
        description="Track and manage your pending tasks"
        actions={
          <Button size="sm" onClick={() => setIsAddModalOpen(true)}>
            <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Task
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <p className="text-sm text-secondary-500">Pending Tasks</p>
          <p className="mt-1 text-2xl font-bold text-secondary-900">{pendingCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">Due Today</p>
          <p className="mt-1 text-2xl font-bold text-warning-600">{todayCount}</p>
        </Card>
        <Card padding="md">
          <p className="text-sm text-secondary-500">High Priority</p>
          <p className="mt-1 text-2xl font-bold text-danger-600">{highPriorityCount}</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="flex gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200',
                activeFilter === filter
                  ? 'bg-primary-600 text-ivory'
                  : 'bg-secondary-100 text-secondary-700 hover:bg-secondary-200',
              )}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-medium transition-all duration-200',
                activeCategory === category
                  ? 'bg-secondary-900 text-ivory'
                  : 'bg-secondary-50 text-secondary-600 hover:bg-secondary-100',
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <Card>
        <CardHeader>
          <CardTitle>Tasks ({filteredTasks.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-secondary-100">
            {filteredTasks.map((task) => {
              const isCompleted = completedTasks.includes(task.id);
              const priority = priorityConfig[task.priority];
              const status = statusConfig[task.status];

              return (
                <div
                  key={task.id}
                  className={cn(
                    'px-6 py-4 transition-all duration-200 hover:bg-secondary-50/50',
                    isCompleted && 'opacity-60',
                  )}
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={cn(
                        'mt-0.5 h-5 w-5 flex-shrink-0 rounded-lg border-2 transition-all duration-200',
                        isCompleted
                          ? 'border-success-500 bg-success-500 text-ivory'
                          : 'border-secondary-300 hover:border-primary-500',
                      )}
                    >
                      {isCompleted && (
                        <svg
                          className="h-full w-full p-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={cn(
                            'font-medium text-secondary-900',
                            isCompleted && 'line-through',
                          )}
                        >
                          {task.title}
                        </p>
                        <Badge variant={priority.variant} size="sm">
                          {priority.label}
                        </Badge>
                        <Badge variant={status.variant} size="sm">
                          {status.label}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-secondary-500">{task.description}</p>
                      <div className="mt-2 flex items-center gap-4 text-xs text-secondary-400">
                        <span className="flex items-center gap-1">
                          <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          {task.dueDate}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg
                            className="h-3.5 w-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                            />
                          </svg>
                          {task.category}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon-sm">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                          />
                        </svg>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Add Task Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Task</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                Task Title <span className="text-danger-500">*</span>
              </label>
              <Input
                placeholder="Enter task title..."
                value={newTask.title}
                onChange={(e) => setNewTask((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                Description
              </label>
              <Input
                placeholder="Enter task description..."
                value={newTask.description}
                onChange={(e) => setNewTask((prev) => ({ ...prev, description: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                  Priority
                </label>
                <Select
                  value={newTask.priority}
                  onValueChange={(value) =>
                    setNewTask((prev) => ({ ...prev, priority: value as Priority }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                  Category
                </label>
                <Select
                  value={newTask.category}
                  onValueChange={(value) => setNewTask((prev) => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cases">Cases</SelectItem>
                    <SelectItem value="Scheduling">Scheduling</SelectItem>
                    <SelectItem value="Providers">Providers</SelectItem>
                    <SelectItem value="Reports">Reports</SelectItem>
                    <SelectItem value="Accounts">Accounts</SelectItem>
                    <SelectItem value="Training">Training</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-secondary-700">
                Due Date
              </label>
              <Select
                value={newTask.dueDate}
                onValueChange={(value) => setNewTask((prev) => ({ ...prev, dueDate: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select due date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Today">Today</SelectItem>
                  <SelectItem value="Tomorrow">Tomorrow</SelectItem>
                  <SelectItem value="This Week">This Week</SelectItem>
                  <SelectItem value="Next Week">Next Week</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddTask} disabled={!newTask.title.trim()}>
              Add Task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
