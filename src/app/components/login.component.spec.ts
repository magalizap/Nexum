import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { LoginComponent } from './login.component';

describe('LoginComponent (1.1-1.3)', () => {
  const signIn = vi.fn();

  function setup() {
    signIn.mockReset();
    TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: { signIn } }],
    });
    const fixture = TestBed.createComponent(LoginComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('does not submit the form when email or password is missing', async () => {
    const fixture = setup();
    await fixture.componentInstance.submit();
    expect(signIn).not.toHaveBeenCalled();
  });

  it('redirects to the dashboard with valid credentials', async () => {
    const fixture = setup();
    signIn.mockResolvedValue({});
    const nav = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance.form.setValue({ email: 'a@b.com', password: 'secreto' });
    await fixture.componentInstance.submit();
    expect(signIn).toHaveBeenCalledWith('a@b.com', 'secreto');
    expect(nav).toHaveBeenCalledWith(['/dashboard']);
  });

  it('shows an error and does not navigate with invalid credentials', async () => {
    const fixture = setup();
    signIn.mockRejectedValue(new Error('Invalid login credentials'));
    const nav = vi.spyOn(TestBed.inject(Router), 'navigate');
    fixture.componentInstance.form.setValue({ email: 'a@b.com', password: 'mal' });
    await fixture.componentInstance.submit();
    fixture.detectChanges();
    expect(nav).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('incorrectos');
  });
});
