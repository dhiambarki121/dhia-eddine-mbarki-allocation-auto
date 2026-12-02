import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserSpaceComponent } from './user-space.component';

describe('UserSpaceComponent', () => {
  let component: UserSpaceComponent;
  let fixture: ComponentFixture<UserSpaceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserSpaceComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserSpaceComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
