import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthServiceService } from 'src/app/services/auth-service.service';

import { CredentialResponse, PromptMomentNotification } from 'google-one-tap';
import { jwtDecode } from 'jwt-decode';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  siteKey: string = "6LdgZuMpAAAAAIf22ppvWkYjUU1ZM1akf66N8kHS";

  loginForm: FormGroup;
  isLoading:boolean = false;

  signinData:any;
  googleLoginData: any = {
    emailId: null, 
    firstName: null,
    lastName: null,
    subId:null
  };


  constructor(private fb: FormBuilder,
    private toastr: ToastrService,
    private authservice:AuthServiceService,
    private router: Router
    ){

      this.loginForm = this.fb.group({
        email: ['', [Validators.required]],
        password: ['',  [Validators.required, Validators.minLength(6)]],
        recaptcha: ['', [Validators.required]]
      });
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
  
        this.authservice.loginWithGoogle(this.googleLoginData).subscribe((res) => {
          if (res.status == true) {
            sessionStorage.setItem('user_edit_id', res.data.user_edit_id);
            sessionStorage.setItem('token', res.token);
            console.log(res)
            this.isLoading = false;
            this.toastr.success(res.msg);
            if(res.data[0].personal_details === 'No'){
              this.router.navigate(['/profile-details']);
            }
            else{
            this.router.navigate(['/dashbord']);
            }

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


    submit(): void {
      if (this.loginForm.invalid) {
        return;
      }
  
        this.isLoading = true;
        const formData = this.loginForm.value;
  
        const loginormdata:any = {
          email : formData.email,
          password : formData.password
         
  
        }
        // console.log("login data",loginormdata)
        this.authservice.loginNormalUser(loginormdata).subscribe((res)=>{
          console.log("login result",res)
          if (res.status == true) {
            // console.log(res.data[0].admin_id);
            this.isLoading = false;
            this.toastr.success(res.msg);
            if(res.data[0].personal_details === 'No'){
              this.router.navigate(['/profile-details']);
            }
            else{
            this.router.navigate(['/dashbord']);
            }
    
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
