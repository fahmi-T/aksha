import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaqAboutComponent } from './faq-about.component';

describe('FaqAboutComponent', () => {
  let component: FaqAboutComponent;
  let fixture: ComponentFixture<FaqAboutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaqAboutComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaqAboutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
