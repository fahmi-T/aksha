import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VideoModalTwoComponent } from './video-modal-two.component';

describe('VideoModalTwoComponent', () => {
  let component: VideoModalTwoComponent;
  let fixture: ComponentFixture<VideoModalTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VideoModalTwoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VideoModalTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
