import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthServiceService } from 'src/app/services/auth-service.service';

@Component({
  selector: 'app-register-details',
  templateUrl: './register-details.component.html',
  styleUrls: ['./register-details.component.css']
})
export class RegisterDetailsComponent {

  registerDetailsForm: FormGroup;
  isLoading:boolean = false

  stateList:any;
  districtList:any;
  cityList:any;
  userEditId:any

  constructor(private fb: FormBuilder,
    private toastr: ToastrService,
    private authservice:AuthServiceService,
    private router: Router
    ){

      this.registerDetailsForm = this.fb.group({
        // firstName: [, [Validators.required]],
        // lastName: ['', [Validators.required]],
        state: ['', [Validators.required]],
        district: ['', [Validators.required]],
        city: ['', [Validators.required]],
        region: ['', [Validators.required]],
        instragramUser: ['', [Validators.required]]
      });
    }

    ngOnInit(): void {
      this.userEditId =  sessionStorage.getItem('user_edit_id');
      // console.log(this.userEditId);
      this.getStateList();
    }

    getStateList()
    {
      this.authservice.getStateList().subscribe((res)=>{
        this.stateList = res.data;
      })
    }

    getDistrictList(stateId:any){
      this.authservice.getDistrictList(stateId).subscribe((res)=>{
        this.districtList = res.data
      })
    }

    getCityList(districtId:any){
      this.authservice.getCityList(districtId).subscribe((res)=>{
        this.cityList = res.data
      })
    }

    submit(): void {
      if (this.registerDetailsForm.invalid) {
        return;
      }
  
        this.isLoading = true;
        const formData = this.registerDetailsForm.value;
  
        const registerFormdata:any = {
          user_edit_id  : this.userEditId,
          state  : formData.state,
          district    : formData.district,
          city : formData.city,
          region : formData.region,
          instagram_username : formData.instragramUser      
  
        }
        // console.log("add data",registerFormdata)
        this.authservice.addRegistrationDetails(registerFormdata).subscribe((res)=>{
          // console.log("add data result",res)
          if (res.status == true) {
            // console.log(res.data[0].admin_id);
            this.isLoading = false;
            this.toastr.success(res.msg);
            this.router.navigate(['/login']);
    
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
