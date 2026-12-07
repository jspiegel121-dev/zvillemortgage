// Small script that replaces the React behaviour of the original Lovable site:
// phone menu, mortgage calculators, and the contact form (sent to /api/contact).
(function () {
  'use strict';

  // ---------- Phone menu ----------
  var toggle = document.querySelector('[data-menu-toggle]');
  var menu = document.getElementById('mobile-navigation');
  if (toggle && menu) {
    var openIcon = toggle.querySelector('[data-icon-open]');
    var closeIcon = toggle.querySelector('[data-icon-close]');
    var setOpen = function (open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (openIcon) openIcon.toggleAttribute('hidden', open);
      if (closeIcon) closeIcon.toggleAttribute('hidden', !open);
    };
    toggle.addEventListener('click', function () {
      setOpen(menu.hidden);
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
  }

  // ---------- Calculators ----------
  var money = function (n) {
    return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  };
  // Monthly principal & interest payment.
  var payment = function (principal, rate, years) {
    var n = years * 12;
    if (principal <= 0 || n <= 0) return 0;
    var r = rate / 100 / 12;
    return r === 0 ? principal / n : (principal * r) / (1 - Math.pow(1 + r, -n));
  };
  // Price you can afford from a monthly P&I budget plus the down payment.
  var affordable = function (monthly, rate, years, down) {
    var n = years * 12;
    var r = rate / 100 / 12;
    var loan = r === 0 ? monthly * n : (monthly * (1 - Math.pow(1 + r, -n))) / r;
    return Math.max(0, loan + down);
  };
  var num = function (input) {
    return Number(input.value) || 0;
  };
  // Replace the leading text of an element, keeping a trailing <span>/mo</span>.
  var setLead = function (el, text) {
    if (!el) return;
    var node = el.firstChild;
    if (node && node.nodeType === 3) node.nodeValue = text;
    else el.insertBefore(document.createTextNode(text), el.firstChild);
  };

  document.querySelectorAll('.shadow-card').forEach(function (card) {
    var heading = card.querySelector('p.font-display');
    var inputs = card.querySelectorAll('input[type="number"]');
    var result = card.querySelector('.bg-secondary p.text-3xl');
    if (!heading || !result || !inputs.length) return;
    var title = heading.textContent.trim();
    var update;

    if (title === 'Find your monthly payment' && inputs.length === 4) {
      var loanLine = card.querySelector('.bg-secondary p.text-sm');
      update = function () {
        var price = num(inputs[0]);
        var loan = price * (1 - num(inputs[1]) / 100);
        if (loanLine) loanLine.textContent = 'Loan amount ' + money(loan);
        setLead(result, money(payment(loan, num(inputs[2]), num(inputs[3]))));
      };
    } else if (title === 'How much home can I afford?' && inputs.length === 3) {
      update = function () {
        result.textContent = money(affordable(num(inputs[0]), num(inputs[2]), 30, num(inputs[1])));
      };
    } else if (title === 'Refinance savings' && inputs.length === 3) {
      update = function () {
        var bal = num(inputs[0]);
        var save = payment(bal, num(inputs[1]), 30) - payment(bal, num(inputs[2]), 30);
        setLead(result, money(Math.max(0, save)));
      };
    }
    if (!update) return;
    inputs.forEach(function (i) {
      i.addEventListener('input', update);
    });
    update();
  });

  // ---------- Toasts (look of the original "sonner" notifications) ----------
  var toaster = document.querySelector('[data-toaster]');
  var toast = function (message, type) {
    if (!toaster) return alert(message);
    var list = toaster.querySelector('ol');
    if (!list) {
      list = document.createElement('ol');
      list.style.cssText =
        'position:fixed;z-index:999999999;bottom:max(24px,env(safe-area-inset-bottom));right:24px;left:auto;margin:0;padding:0;list-style:none;width:356px;max-width:calc(100vw - 32px);display:flex;flex-direction:column;gap:14px;';
      if (window.innerWidth < 600) list.style.right = '16px';
      toaster.appendChild(list);
    }
    var ok = type === 'success';
    var icon = ok
      ? '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" height="20" width="20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clip-rule="evenodd"></path></svg>'
      : '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" height="20" width="20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"></path></svg>';
    var li = document.createElement('li');
    li.setAttribute('role', 'status');
    li.className = 'border-border bg-background text-foreground shadow-lg';
    li.style.cssText =
      'display:flex;align-items:center;gap:6px;padding:16px;border-width:1px;border-style:solid;border-radius:8px;font-size:13px;line-height:1.4;opacity:0;transform:translateY(100%);transition:opacity .4s,transform .4s;';
    li.innerHTML = '<div style="display:flex;width:16px;height:16px;margin-left:-3px;margin-right:4px;flex-shrink:0;align-items:center;justify-content:center">' + icon + '</div><div style="font-weight:500"></div>';
    li.lastChild.textContent = message;
    list.appendChild(li);
    requestAnimationFrame(function () {
      li.style.opacity = '1';
      li.style.transform = 'none';
    });
    setTimeout(function () {
      li.style.opacity = '0';
      li.style.transform = 'translateY(100%)';
      setTimeout(function () {
        li.remove();
      }, 400);
    }, 4000);
  };

  // ---------- Contact form ----------
  var form = document.querySelector('form[data-contact-form]');
  if (form) {
    var button = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = Object.fromEntries(new FormData(form));
      var name = String(data.name || '').trim();
      var email = String(data.email || '').trim();
      if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
        toast('Please enter your name and a valid email.', 'error');
        return;
      }
      button.disabled = true;
      button.textContent = 'Sending…';
      fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
        .then(function (res) {
          return res.ok ? res.json() : Promise.reject(res);
        })
        .then(function () {
          toast("Thanks! We'll be in touch within one business day.", 'success');
          form.reset();
        })
        .catch(function () {
          toast('Something went wrong. Please call us instead.', 'error');
        })
        .finally(function () {
          button.disabled = false;
          button.textContent = 'Send';
        });
    });
  }
})();
