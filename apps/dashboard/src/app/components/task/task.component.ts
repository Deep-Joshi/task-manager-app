import { Component, OnInit } from '@angular/core';
import {
    CdkDragDrop,
    DragDropModule,
    moveItemInArray,
    transferArrayItem,
} from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { TaskService } from '../../services/task/task.service';
import { HttpErrorResponse } from '@angular/common/http';
import { TaskResponseDTO } from '@secure-task-manager-app/data';

enum TaskCategory {
    FEATURE = 'Feature',
    BUG = 'Bug',
    SPIKE = 'Spike',
    TASK = 'Task',
}

enum TaskStatus {
    TODO = 'Todo',
    IN_PROGRESS = 'InProgress',
    BLOCKED = 'Blocked',
    DONE = 'Done',
}

@Component({
    selector: 'app-tasks',
    imports: [CommonModule, ReactiveFormsModule, FormsModule, DragDropModule],
    templateUrl: './task.component.html',
    styleUrls: ['./task.component.scss'],
})
export class TaskComponent implements OnInit {
    public TaskStatus = TaskStatus;
    public tasks: TaskResponseDTO[] = [];
    public columns: { status: TaskStatus; tasks: TaskResponseDTO[] }[] = [
        { status: TaskStatus.TODO, tasks: [] },
        { status: TaskStatus.IN_PROGRESS, tasks: [] },
        { status: TaskStatus.BLOCKED, tasks: [] },
        { status: TaskStatus.DONE, tasks: [] },
    ];
    public connectedDropLists: string[] = [];
    public organizations: { id: number; name: string }[] = [];
    public selectedOrganization = '';

    public searchText = '';
    public categoryFilter = '';
    public taskCategories: TaskCategory[] = Object.values(TaskCategory);

    public canCreateTask = true;

    public taskForm: FormGroup;
    public isEditing = false;
    public editingTask?: TaskResponseDTO;
    public showModal = false;
    public errorMessage: string;
    public successMessage: string;

    public constructor(private taskService: TaskService, private fb: FormBuilder) {}

    public ngOnInit(): void {
        this.columns = Object.values(TaskStatus).map((status) => ({
            status,
            tasks: [],
        }));

        const organizationInfo = localStorage.getItem('organizations');
        this.organizations = organizationInfo ? JSON.parse(organizationInfo) : [];
        if (this.organizations.length > 0) this.selectedOrganization = this.organizations[0].name;

        this.connectedDropLists = Object.values(TaskStatus);
        this.initForm();
        this.loadTasks();
    }

    public onOrganizationChange(event: Event): void {
        const selectElement = event.target as HTMLSelectElement | null;
        if (selectElement) {
            this.selectedOrganization = selectElement.value;
            this.loadTasks();
        }
    }

    public initForm(): void {
        this.taskForm = this.fb.group({
            title: ['', Validators.required],
            description: ['', Validators.required],
            category: [TaskCategory.FEATURE, Validators.required],
            status: [TaskStatus.TODO, Validators.required],
            ...(this.isEditing
                ? {}
                : { organizationName: [this.organizations[0]?.name, Validators.required] }),
        });
    }

    public loadTasks(): void {
        this.taskService.getTaskList().subscribe({
            next: (tasks) => {
                this.tasks = tasks;
                this.updateColumns();
                this.errorMessage = '';
            },
            error: (err) => this.showError(err),
        });
    }

    public updateColumns(): void {
        let filtered = this.tasks;

        if (this.searchText.trim()) {
            filtered = filtered.filter(
                (task) =>
                    task.title.toLowerCase().includes(this.searchText.toLowerCase()) ||
                    task.description?.toLowerCase().includes(this.searchText.toLowerCase())
            );
        }

        if (this.categoryFilter)
            filtered = filtered.filter((task) => task.category === this.categoryFilter);

        this.columns = Object.values(TaskStatus).map((status) => ({
            status,
            tasks: filtered.filter((task) => task.status === status),
        }));

        this.connectedDropLists = this.columns.map((c) => c.status);
    }

    public drop(event: CdkDragDrop<TaskResponseDTO[]>, status: TaskStatus): void {
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            transferArrayItem(
                event.previousContainer.data,
                event.container.data,
                event.previousIndex,
                event.currentIndex
            );

            const movedTask = event.container.data[event.currentIndex];
            movedTask.status = status;

            this.taskService.updateTaskStatus(movedTask.id, status).subscribe({
                next: () => {},
                error: (err) => this.showError(err),
            });
        }
    }

    public canUpdateTask(task: TaskResponseDTO): boolean {
        return true;
    }

    public canDeleteTask(task: TaskResponseDTO): boolean {
        return true;
    }

    public openCreateTaskModal(): void {
        this.isEditing = false;
        this.showModal = true;
        this.taskForm.reset({
            organizationName: this.organizations[0].name,
            category: TaskCategory.FEATURE,
            status: TaskStatus.TODO,
        });
    }

    public openEditTaskModal(task: TaskResponseDTO): void {
        this.isEditing = true;
        this.editingTask = task;
        this.showModal = true;
        this.taskForm.patchValue({ ...task });
    }

    public closeModal(): void {
        this.showModal = false;
        this.editingTask = undefined;
        this.taskForm.reset();
    }

    public saveTask(): void {
        if (this.taskForm.invalid) return;

        const data = this.taskForm.value;
        if (this.isEditing && this.editingTask) {
            const updatedTask = { ...this.editingTask, ...data };
            this.taskService.updateTask(updatedTask).subscribe({
                next: () => {
                    this.loadTasks();
                    this.closeModal();
                    this.showSuccessMessage(`Successfully updated the task: ${updatedTask.title}`);
                },
                error: (err) => {
                    this.errorMessage = err.message;
                },
            });
        } else {
            const organizationId = this.organizations?.find(
                (organization) => data.organizationName === organization.name
            )?.id;
            this.taskService.createTask({ ...data, organizationId }).subscribe({
                next: () => {
                    this.loadTasks();
                    this.closeModal();
                    this.showSuccessMessage(
                        `Successfully created the task: ${data.title} in organization: ${data.organizationName}`
                    );
                },
                error: (err) => this.showError(err),
            });
        }
    }

    public deleteTask(task: TaskResponseDTO): void {
        if (!confirm(`Are you sure you want to delete "${task.title}"?`)) return;

        this.taskService.deleteTask(task.id).subscribe({
            next: () => {
                this.loadTasks();
                this.showSuccessMessage(`Successfully deleted the task: ${task.title}`);
            },
            error: (err) => this.showError(err),
        });
    }

    public clearCategoryFilter(): void {
        this.categoryFilter = '';
        this.updateColumns();
    }

    private showSuccessMessage(message: string) {
        this.successMessage = message;
        setTimeout(() => {
            this.successMessage = '';
        }, 5000);
    }

    private showError(err: HttpErrorResponse) {
        this.errorMessage = err.message || 'Something went wrong';

        setTimeout(() => {
            this.errorMessage = '';
        }, 5000);
    }
}
