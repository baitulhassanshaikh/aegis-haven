const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/case', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'admin_login',
        admin_password: password.trim(),
      }),
    });
    if (res.ok) {
      setIsAuth(true);
    } else {
      setAuthError('Invalid admin password.');
    }
  };