import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthDrawerComponent } from './auth-drawer.component';

describe('AuthDrawerComponent', () => {
  let component: AuthDrawerComponent;
  let fixture: ComponentFixture<AuthDrawerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthDrawerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuthDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
