import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { timeout } from 'rxjs/operators';

import { StudentService } from '../../services/student';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-students',

  imports: [
    CommonModule,
    FormsModule
  ],

  templateUrl: './students.html',
  styleUrl: './students.css'
})
export class Students implements OnInit {

  students: any[] = [];

  showForm = false;
  isEditMode = false;

  loading = false;

  errorMessage = '';
  successMessage = '';

  username = '';

  student = {
    id: 0,
    name: '',
    email: '',
    course: '',
    age: 0
  };


  constructor(
    private studentService: StudentService,
    private authService: AuthService,
    private router: Router,
    private changeDetectorRef: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.username =
      this.authService.getUsername() || 'User';

    this.loadStudents();
  }


  // ============================
  // GET ALL STUDENTS
  // ============================

  loadStudents(): void {

    if (!this.authService.isAuthenticated()) {

      this.logout();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.changeDetectorRef.detectChanges();


    this.studentService
      .getStudents()
      .pipe(
        timeout(10000)
      )
      .subscribe({

        next: (data) => {

          console.log('Students loaded:', data);

          this.students = data;

          this.loading = false;

          this.errorMessage = '';

          this.changeDetectorRef.detectChanges();
        },


        error: (error) => {

          console.error(
            'Error loading students:',
            error
          );


          if (error.name === 'TimeoutError') {

            this.errorMessage =
              'Request timeout. Backend server is not responding.';

          }

          else if (error.status === 0) {

            this.errorMessage =
              'Cannot connect to backend server. Please make sure the backend is running.';

          }

          else if (error.status === 401) {

            this.errorMessage =
              'Session expired. Please login again.';

            this.changeDetectorRef.detectChanges();

            this.logout();

            return;
          }

          else {

            this.errorMessage =
              'Failed to load students.';
          }


          this.loading = false;

          this.changeDetectorRef.detectChanges();
        }

      });
  }


  // ============================
  // OPEN ADD FORM
  // ============================

  openAddForm(): void {

    this.isEditMode = false;

    this.showForm = true;

    this.student = {

      id: 0,

      name: '',

      email: '',

      course: '',

      age: 0

    };

    this.errorMessage = '';

    this.successMessage = '';

    this.changeDetectorRef.detectChanges();
  }


  // ============================
  // OPEN EDIT FORM
  // ============================

  openEditForm(student: any): void {

    this.isEditMode = true;

    this.showForm = true;

    this.student = {
      ...student
    };

    this.errorMessage = '';

    this.successMessage = '';

    this.changeDetectorRef.detectChanges();
  }


  // ============================
  // CANCEL FORM
  // ============================

  cancelForm(): void {

    this.showForm = false;

    this.student = {

      id: 0,

      name: '',

      email: '',

      course: '',

      age: 0

    };

    this.errorMessage = '';

    this.successMessage = '';

    this.changeDetectorRef.detectChanges();
  }


  // ============================
  // SAVE STUDENT
  // ============================

  saveStudent(): void {

    // Basic validation

    if (
      !this.student.name ||
      !this.student.email ||
      !this.student.course ||
      !this.student.age
    ) {

      this.errorMessage =
        'Please fill all fields.';

      this.changeDetectorRef.detectChanges();

      return;
    }


    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.changeDetectorRef.detectChanges();


    if (this.isEditMode) {

      this.updateStudent();

    }
    else {

      this.addStudent();
    }
  }


  // ============================
  // ADD STUDENT
  // ============================

  addStudent(): void {

    const newStudent = {

      name: this.student.name,

      email: this.student.email,

      course: this.student.course,

      age: this.student.age

    };


    this.studentService
      .addStudent(newStudent)
      .subscribe({

        next: () => {

          console.log(
            'Student added successfully'
          );

          this.loading = false;

          this.successMessage =
            'Student added successfully.';

          this.changeDetectorRef.detectChanges();


          setTimeout(() => {

            this.cancelForm();

            this.loadStudents();

          }, 1000);
        },


        error: (error) => {

          console.error(
            'Error adding student:',
            error
          );

          this.loading = false;


          if (error.status === 403) {

            this.errorMessage =
              'You do not have permission to add students. Only admins can add students.';
          }

          else if (error.status === 400) {

            this.errorMessage =
              'Invalid student data. Please check your input.';
          }

          else if (error.status === 0) {

            this.errorMessage =
              'Cannot connect to backend server.';
          }

          else {

            this.errorMessage =
              'Failed to add student.';
          }


          this.changeDetectorRef.detectChanges();
        }

      });
  }


  // ============================
  // UPDATE STUDENT
  // ============================

  updateStudent(): void {

    const updatedStudent = {

      name: this.student.name,

      email: this.student.email,

      course: this.student.course,

      age: this.student.age

    };


    this.studentService
      .updateStudent(
        this.student.id,
        updatedStudent
      )
      .subscribe({

        next: () => {

          console.log(
            'Student updated successfully'
          );

          this.loading = false;

          this.successMessage =
            'Student updated successfully.';

          this.changeDetectorRef.detectChanges();


          setTimeout(() => {

            this.cancelForm();

            this.loadStudents();

          }, 1000);
        },


        error: (error) => {

          console.error(
            'Error updating student:',
            error
          );

          this.loading = false;


          if (error.status === 403) {

            this.errorMessage =
              'You do not have permission to update students. Only admins can update students.';
          }

          else if (error.status === 404) {

            this.errorMessage =
              'Student not found.';
          }

          else if (error.status === 0) {

            this.errorMessage =
              'Cannot connect to backend server.';
          }

          else {

            this.errorMessage =
              'Failed to update student.';
          }


          this.changeDetectorRef.detectChanges();
        }

      });
  }


  // ============================
  // DELETE STUDENT
  // ============================

  deleteStudent(id: number): void {

    const confirmed = confirm(
      'Are you sure you want to delete this student?'
    );


    if (!confirmed) {

      return;
    }


    this.loading = true;

    this.errorMessage = '';

    this.successMessage = '';

    this.changeDetectorRef.detectChanges();


    this.studentService
      .deleteStudent(id)
      .subscribe({

        next: () => {

          console.log(
            'Student deleted successfully'
          );

          this.loading = false;

          this.successMessage =
            'Student deleted successfully.';

          this.changeDetectorRef.detectChanges();


          // Reload immediately
          this.loadStudents();
        },


        error: (error) => {

          console.error(
            'Error deleting student:',
            error
          );

          this.loading = false;


          if (error.status === 403) {

            this.errorMessage =
              'You do not have permission to delete students. Only admins can delete students.';
          }

          else if (error.status === 404) {

            this.errorMessage =
              'Student not found.';
          }

          else if (error.status === 0) {

            this.errorMessage =
              'Cannot connect to backend server.';
          }

          else {

            this.errorMessage =
              'Failed to delete student.';
          }


          this.changeDetectorRef.detectChanges();
        }

      });
  }


  // ============================
  // LOGOUT
  // ============================

  logout(): void {

    this.authService.logout();

    this.router.navigate(['/login']);
  }

}