import { Component, OnInit } from '@angular/core';
import { AbstractControl,FormBuilder, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

import { CredentialResponse, PromptMomentNotification } from 'google-one-tap';
import { jwtDecode } from 'jwt-decode';
import { AuthServiceService } from 'src/app/services/auth-service.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  signinData:any;
  googleLoginData: any = {
    emailId: null, 
    firstName: null,
    lastName: null,
    subId:null
  };

  signupForm: FormGroup;
  currentStep: number = 1;
  maxDate: string | undefined;
  isLoading:boolean = false

  constructor(private fb: FormBuilder,
    private router: Router,
    private toastr: ToastrService,
    private authservice:AuthServiceService
    ) {
    this.maxDate = new Date().toISOString().split('T')[0];

    this.signupForm = this.fb.group({
      firstName: ['', [Validators.required,noSpacesValidator()]],
      lastName: ['', [Validators.required,noSpacesValidator()]],
      email: ['', [Validators.required, Validators.email,validEmailDomainValidator()]],
      password: ['', [Validators.required, Validators.minLength(6),noSpacesValidator()]],
      confirmPass: ['',[Validators.required,passwordMatchValidator()]]
    }, { validators: passwordMatchValidator() });;
  }

  ngOnInit(): void {
    //Google login
    // @ts-ignore
    window.onGoogleLibraryLoad = () => {
      // @ts-ignore
      window.google.accounts.id.disableAutoSelect();
    };

    this.loadGoogleSSOScript('2.apps.googleusercontent.com');
  }

  loadGoogleSSOScript(clientId: string) {
    // @ts-ignore
    window.onGoogleLibraryLoad = () => {
      // @ts-ignore
      google.accounts.id.initialize({
        // client_id: '449969755936-bv0lmn1ktlgsqru7nfov7i4p6dr66i3n.apps.googleusercontent.com',
        client_id: '322640688862-ctmqvem7omcugblj4dhdege6t7tvrjmr.apps.googleusercontent.com',
        callback: this.handleCredentialResponse.bind(this),
        auto_select: false,
        cancel_on_tap_outside: true
      });
      // @ts-ignore
      google.accounts.id.renderButton(
        // @ts-ignore
        document.getElementById('g_id_onload'),
        { theme: 'outline', size: 'large', width: '100%' }
      );
      // @ts-ignore
      google.accounts.id.prompt();
    };
  }

  handleCredentialResponse(response: CredentialResponse) {
    if (response.credential) {
      const decodedToken = jwtDecode(response.credential);
      this.signinData = decodedToken;
      let toArray =  this.signinData.name.split(" ");

      this.googleLoginData = {
        first_name : toArray[0],
        last_name : toArray[1],
        email : this.signinData.email,
        subject_id : this.signinData.sub

      } 
      
      sessionStorage.setItem('googleFirstName', this.googleLoginData.firstName);
      sessionStorage.setItem('googleLastName', this.googleLoginData.lastName);

      // console.log(this.googleLoginData)

      this.authservice.signUpWithGoogle(this.googleLoginData).subscribe((res) => {
        console.log(res);
        if (res.status == true) {
          sessionStorage.setItem('user_edit_id', res.data.user_edit_id);
          // console.log(res.data[0].admin_id);
          this.isLoading = false;
          this.toastr.success(res.msg);
          this.router.navigate(['/profile-details']);
      //     sessionStorage.setItem('userId', res.data.userId);

      //     if (!res.data.profileRegistered) {
      //       console.log("res.data.profileRegistered data");
      //       this.router.navigate(['/registerdetails']).then(() => {
      //         window.location.reload();
      //       });
      //     } else if(!res.data.profileCompleted) {
      //       this.router.navigate(['/completeprofile']).then(() => {
      //         window.location.reload();
      //       });
      //     } else if(res.data.profileRegistered && res.data.profileCompleted) {
      //       //  sessionStorage.setItem('token', res.data.token);
      //       this.router.navigate(['/dashboard']).then(() => {
      //         window.location.reload();
      //       });
      //     }
        } else {
          console.log(res)
          this.isLoading = false;
          this.toastr.error(res.msg);
          if(res.msg === "Email already exist"){
            this.router.navigate(['/login']);
          }
          
        }

      }, (err) => {
        console.log(err);
        this.isLoading = false;
        this.toastr.error(err.msg);
        // this.errorMessage = 'Invalid email or password.';
      });


    } else {

      console.log('Google One Tap login failed or canceled.');
    }
  }

  next(): void {
    if (this.signupForm.valid || this.currentStep < 2) {
      this.currentStep++;
    }
  }

  prev(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  submit(): void {
    if (this.signupForm.invalid) {
      return;
    }

      this.isLoading = true;
      const formData = this.signupForm.value;

      const signFormdata:any = {
        first_name : formData.firstName,
        last_name : formData.lastName,
        email : formData.email,
        password : formData.password,
        confirm_password : formData.confirmPass

      }
      // console.log("add data",signFormdata)
      this.authservice.signUp(signFormdata).subscribe((res)=>{
        if (res.status == true) {
          sessionStorage.setItem('user_edit_id', res.data.user_edit_id);
          // console.log(res.data[0].admin_id);
          this.isLoading = false;
          this.toastr.success(res.msg);
          this.router.navigate(['/profile-details']);
  
        } else if (res.status == false) {
          this.isLoading = false;
          this.toastr.error(res.msg);
        }
      },
      (err)=>{
        this.isLoading = false;
        this.toastr.error(err.msg);
  
      })
    
      
    
  }

}

export function passwordMatchValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: boolean } | null => {
    const password = control.get('password');
    const confirmPass = control.get('confirmPass');
    
    // If the password and confirmPass values do not match, return a validation error
    if (password && confirmPass && password.value !== confirmPass.value) {
      return { mismatch: true };
    }
    return null; // Return null if validation passes
  };
}

export function noSpacesValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: boolean } | null => {
    const value = control.value;
    
    // Check if the value contains any spaces
    if (value && value.includes(' ')) {
      return { hasSpaces: true }; // Return an error if spaces are found
    }
    return null; // Return null if validation passes
  };
}
export function validEmailDomainValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: boolean } | null => {
    const email = control.value;

    // Regular expression for validating email domains
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|in|org|net|edu|gov|mil|co)$/;
    
    // Check if the email matches the pattern
    if (email && !emailPattern.test(email)) {
      return { invalidDomain: true }; // Return an error if the domain is invalid
    }
    return null; // Return null if validation passes
  };
}

// import { Component, OnInit } from '@angular/core';
// import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// @Component({
//   selector: 'app-signup',
//   templateUrl: './signup.component.html',
//   styleUrls: ['./signup.component.css']
// })
// export class SignupComponent {
//   signupForm: FormGroup;
//   currentStep: number = 1;
//   maxDate: string | undefined;
//   isLoading:boolean = false
//   steps = [
//     { label: 'Name' },
//     { label: 'Contact' },
//     { label: 'Birth' },
//     { label: 'Login' },
//   ];

//   constructor(private fb: FormBuilder) {
//     this.maxDate = new Date().toISOString().split('T')[0];

//     this.signupForm = this.fb.group({
//       firstName: ['', Validators.required],
//       lastName: ['', Validators.required],
//       email: ['', [Validators.required, Validators.email]],
//       phone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
//       dob: ['', Validators.required],
//       gender: ['', Validators.required],
//       username: ['', Validators.required],
//       password: ['', [Validators.required, Validators.minLength(6)]],
//     });
//   }

//   ngOnInit(): void {}

//   next(): void {
//     if (this.signupForm.valid || this.currentStep < this.steps.length) {
//       this.currentStep++;
//     }
//   }

//   prev(): void {
//     if (this.currentStep > 1) {
//       this.currentStep--;
//     }
//   }

//   submit(): void {
//     if (this.signupForm.invalid) {
//       return;
//     }
    
//       this.isLoading = true;
//       // Handle form submission
//       console.log('Form Submitted', this.signupForm.value);
//       this.currentStep = 5;
    
//   }

// }
