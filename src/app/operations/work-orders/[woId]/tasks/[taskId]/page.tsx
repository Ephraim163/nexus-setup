// ⚠️ Context Warning (Cursor File)
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createSupabaseClient } from '@/lib/supabase-client';
import BackNavigation from '@/components/ui/BackNavigation';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'READY' | 'IN_WORK' | 'AWAITING_INSPECTION' | 'BLOCKED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  requires_inspection: boolean;
  rii_required: boolean;
  assigned_to?: {
    id: string;
    full_name: string;
    role: string;
  };
  created_by: {
    full_name: string;
  };
  created_at: string;
  updated_at: string;
}

interface TaskStep {
  id: string;
  step_no: number;
  text: string;
  status: 'PENDING' | 'COMPLETED' | 'SKIPPED';
  performed_by?: {
    full_name: string;
  };
  performed_at?: string;
}

interface User {
  id: string;
  full_name: string;
  role: string;
}

export default function TaskExecutionPage() {
  const params = useParams();

  const supabase = createSupabaseClient();
  
  const [task, setTask] = useState<Task | null>(null);
  const [steps, setSteps] = useState<TaskStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAddStep, setShowAddStep] = useState(false);
  const [newStep, setNewStep] = useState({ text: '' });
  
  const woId = params.woId as string;
  const taskId = params.taskId as string;

  const fetchTask = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('tasks')
        .select(`
          *,
          assigned_to:users!assigned_to(id, full_name, role),
          created_by:users!created_by(full_name)
        `)
        .eq('id', taskId)
        .single();

      if (error) throw error;
      setTask(data);
    } catch (err) {
      console.error('Error fetching task:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch task');
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  const fetchSteps = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('task_steps')
        .select(`
          *,
          performed_by:users!performed_by(full_name)
        `)
        .eq('task_id', taskId)
        .order('step_no');

      if (error) throw error;
      setSteps(data || []);
    } catch (err) {
      console.error('Error fetching steps:', err);
    }
  }, [taskId]);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: userData, error } = await supabase
          .from('users')
          .select('id, full_name, role')
          .eq('id', user.id)
          .single();

        if (!error && userData) {
          setCurrentUser(userData);
        }
      }
    } catch (err) {
      console.error('Error fetching current user:', err);
    }
  }, []);

  useEffect(() => {
    if (taskId) {
      fetchTask();
      fetchSteps();
      fetchCurrentUser();
    }
  }, [taskId, fetchTask, fetchSteps, fetchCurrentUser]);

  const addStep = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newStep.text.trim()) {
      setError('Step text is required');
      return;
    }

    try {
      setError(null);
      setSubmitting(true);

      const stepData = {
        task_id: taskId,
        step_no: steps.length + 1,
        text: newStep.text.trim(),
        status: 'PENDING'
      };

      const { error } = await supabase
        .from('task_steps')
        .insert([stepData]);

      if (error) throw error;

      // Reset form and refresh
      setNewStep({ text: '' });
      setShowAddStep(false);
      fetchSteps();
    } catch (err) {
      console.error('Error adding step:', err);
      setError(err instanceof Error ? err.message : 'Failed to add step');
    } finally {
      setSubmitting(false);
    }
  };

  const updateStepStatus = async (stepId: string, newStatus: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const updateData: { status: string; performed_by?: string; performed_at?: string } = { status: newStatus };
      
      if (newStatus === 'COMPLETED') {
        updateData.performed_by = user.id;
        updateData.performed_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('task_steps')
        .update(updateData)
        .eq('id', stepId);

      if (error) throw error;

      // Refresh steps
      fetchSteps();
    } catch (err) {
      console.error('Error updating step status:', err);
      setError(err instanceof Error ? err.message : 'Failed to update step status');
    }
  };

  const updateTaskStatus = async (newStatus: string) => {
    if (!task) return;

    try {
      setSubmitting(true);
      
      const { error } = await supabase
        .from('tasks')
        .update({ status: newStatus })
        .eq('id', taskId);

      if (error) throw error;

      // Refresh the task
      fetchTask();
    } catch (err) {
      console.error('Error updating task status:', err);
      setError(err instanceof Error ? err.message : 'Failed to update task status');
    } finally {
      setSubmitting(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL': return 'bg-red-100 text-red-800';
      case 'HIGH': return 'bg-orange-100 text-orange-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'LOW': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CLOSED': return 'bg-green-100 text-green-800';
      case 'IN_WORK': return 'bg-blue-100 text-blue-800';
      case 'AWAITING_INSPECTION': return 'bg-purple-100 text-purple-800';
      case 'BLOCKED': return 'bg-red-100 text-red-800';
      case 'READY': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800';
      case 'SKIPPED': return 'bg-yellow-100 text-yellow-800';
      case 'PENDING': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <BackNavigation href={`/operations/work-orders/${woId}/tasks`} label="← Back to Tasks" />
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Task Not Found
            </h3>
            <p className="text-gray-500">
              The task you&apos;re looking for doesn&apos;t exist.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BackNavigation href={`/operations/work-orders/${woId}/tasks`} label="← Back to Tasks" />
        
        {/* Task Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{task.title}</h1>
              <p className="mt-2 text-xl text-gray-600">{task.description || 'No description'}</p>
              
              {/* Task Metadata */}
              <div className="flex space-x-4 mt-4">
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(task.priority)}`}>
                  {task.priority} Priority
                </span>
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(task.status)}`}>
                  {task.status.replace('_', ' ')}
                </span>
                {task.requires_inspection && (
                  <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                    Inspection Required
                  </span>
                )}
                {task.rii_required && (
                  <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                    RII Required
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex space-x-3">
              <select
                value={task.status}
                onChange={(e) => updateTaskStatus(e.target.value)}
                disabled={submitting}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="READY">Ready</option>
                <option value="IN_WORK">In Work</option>
                <option value="AWAITING_INSPECTION">Awaiting Inspection</option>
                <option value="BLOCKED">Blocked</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Task Assignment */}
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">Assigned To</label>
              <p className="text-sm text-gray-900 mt-1">
                {task.assigned_to?.full_name || 'Unassigned'}
              </p>
              {task.assigned_to && (
                <p className="text-xs text-gray-500">{task.assigned_to.role}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Created By</label>
              <p className="text-sm text-gray-900 mt-1">{task.created_by.full_name}</p>
            </div>
          </div>
        </div>

        {/* Task Steps */}
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Task Steps</h2>
            <button
              onClick={() => setShowAddStep(!showAddStep)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              {showAddStep ? 'Cancel' : '+ Add Step'}
            </button>
          </div>

          {/* Add Step Form */}
          {showAddStep && (
            <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
              <form onSubmit={addStep} className="space-y-4">
                <div>
                  <label htmlFor="stepText" className="block text-sm font-medium text-gray-700 mb-2">
                    Step Description
                  </label>
                  <textarea
                    id="stepText"
                    value={newStep.text}
                    onChange={(e) => setNewStep({ text: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe the maintenance step to be performed..."
                    required
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowAddStep(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
                  >
                    {submitting ? 'Adding...' : 'Add Step'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Steps List */}
          {steps.length === 0 ? (
            <div className="text-center py-8">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No steps created yet
              </h3>
              <p className="text-gray-500">
                Add steps to break down this maintenance task.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div key={step.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium text-gray-600">
                        {step.step_no}
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{step.text}</p>
                          {step.performed_by && (
                            <p className="text-xs text-gray-500 mt-1">
                              Completed by {step.performed_by.full_name} on {formatDate(step.performed_at!)}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStepStatusColor(step.status)}`}>
                            {step.status}
                          </span>
                          
                          {step.status === 'PENDING' && (
                            <div className="flex space-x-1">
                              <button
                                onClick={() => updateStepStatus(step.id, 'COMPLETED')}
                                className="px-2 py-1 text-xs bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                              >
                                Complete
                              </button>
                              <button
                                onClick={() => updateStepStatus(step.id, 'SKIPPED')}
                                className="px-2 py-1 text-xs bg-yellow-600 text-white rounded hover:bg-yellow-700 transition-colors"
                              >
                                Skip
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Progress Summary */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Progress Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {steps.filter(s => s.status === 'COMPLETED').length}
              </div>
              <div className="text-sm text-gray-500">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {steps.filter(s => s.status === 'SKIPPED').length}
              </div>
              <div className="text-sm text-gray-500">Skipped</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">
                {steps.filter(s => s.status === 'PENDING').length}
              </div>
              <div className="text-sm text-gray-500">Pending</div>
            </div>
          </div>
          
          {steps.length > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Progress</span>
                <span>{Math.round((steps.filter(s => s.status === 'COMPLETED').length / steps.length) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(steps.filter(s => s.status === 'COMPLETED').length / steps.length) * 100}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
