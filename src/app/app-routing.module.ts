import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MainlayoutComponent } from './layout/app-layout/mainlayout/mainlayout.component';
import { AuthlayoutComponent } from './layout/app-layout/authlayout/authlayout.component';
import { SignupComponent } from './authentication/signup/signup.component';
import { RegisterDetailsComponent } from './components/register-details/register-details.component';
import { LoginComponent } from './authentication/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';


const routes: Routes = [
  {
    path: "",
    component: MainlayoutComponent,
    children: [
      {path: "",component:SignupComponent },
      {path: "profile-details",component:RegisterDetailsComponent},
      {path:"login",component:LoginComponent},
      {path:"dashbord",component:DashboardComponent}
    ],
  }
  // {
  //   path: "authentication",
  //   component: AuthlayoutComponent,
  //   loadChildren: () =>
  //     import("./authentication/authentication.module").then(
  //       (m) => m.AuthenticationModule
  //     ),
  // },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    scrollPositionRestoration: 'enabled',
    scrollOffset: [0, 0], 
    useHash: true
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
