import { Injectable } from '@angular/core';
import { HttpClient,HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class AuthServiceService {

  token: any;
  headers: any;

  urlLive='https://logicalat.in/social_gabbar/index.php';

  constructor(private http:HttpClient) {  }

  private getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('token');
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }
  
  //Sign Up With Normal User
  signUp(data:any):Observable<any>{
    return this.http.post<any[]>(this.urlLive+`/api/user/user/register_user/`,data);
  }

  //Sign Up With Google
  signUpWithGoogle(data:any):Observable<any>{
    return this.http.post<any[]>(this.urlLive+`/api/user/user/register_user_with_goggle/`,data);
  }

  //Get State List
  getStateList():Observable<any>{
    return this.http.get<any[]>(this.urlLive+`/api/user/user/state_dropdown/`);
  }

  //Get District List
  getDistrictList(stateId:any):Observable<any>{
    return this.http.get<any[]>(this.urlLive+`/api/user/user/district_dropdown/${stateId}`);
  }

  //Get City List
  getCityList(districtId:any):Observable<any>{
    return this.http.get<any[]>(this.urlLive+`/api/user/user/city_dropdown/${districtId}`);
  }

  //Add Registeration Details
  addRegistrationDetails(data:any):Observable<any>{
    return this.http.post<any[]>(this.urlLive+`/api/user/user/update_data_by_user_edit_id/`,data);
  }

  //Login With Normal User
  loginNormalUser(data:any):Observable<any>{
    return this.http.post<any[]>(this.urlLive+`/api/user/user/sign_in/`,data);
  }

  //Login With Google
  loginWithGoogle(data:any):Observable<any>{
    return this.http.post<any[]>(this.urlLive+`/api/user/user/sign_in_with_google/`,data);
  }
}
