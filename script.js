/* ============================================================
   NAVAA OFFICIAL — CONSOLIDATED APPLICATION JAVASCRIPT
   Execution order preserved: Theme → Dashboard tabs → Wallet/App → Earn → Refer
   CONTRACT ABIs ARE PRESERVED VERBATIM. Do not edit ABI arrays casually.
   ============================================================ */

/* 01. THEME SYSTEM — formerly inline script 1 in index.html */


      /*=========================================================
                          JAVASCRIPT START
      ==========================================================*/
      
      /*========================================
                  NAVAA THEME SYSTEM
      ========================================*/

      const themeToggle = document.getElementById("themeToggle");
      function setTheme(theme) {
        const safeTheme = theme === "light" ? "light" : "dark";
        document.documentElement.setAttribute(
          "data-theme",
          safeTheme
        );

        try {
          localStorage.setItem("navaa-theme", safeTheme);
        } catch (_) {
          // Theme still works for this page view when storage is unavailable.
        }

        if (themeToggle) {
          themeToggle.textContent =
            safeTheme === "dark" ? "☀" : "☾";
        }
      }
      
      /**************************************
                  Load saved theme
      **************************************/

      let savedTheme = "dark";
      try {
        savedTheme = localStorage.getItem("navaa-theme") === "light" ? "light" : "dark";
      } catch (_) {
        // Use the default theme when browser storage is unavailable.
      }
      setTheme(savedTheme);

    /**************************************
                  Toggle theme
    **************************************/

      themeToggle?.addEventListener("click", () => {

        const currentTheme =
          document.documentElement.getAttribute("data-theme");
        setTheme(
          currentTheme === "dark" ? "light" : "dark"
        );
      });
      
    

/* 02. DASHBOARD CARD TABS — formerly inline script 2 in index.html */


/* 03. WALLET / TOKEN BALANCE / PAGE NAVIGATION — formerly inline script 3 in index.html */


      (() => {
        'use strict';
        const TOKEN_ADDRESS =
          '0x82dba663278ADF0c398c1795a31760c7a76CA932';

        const POLYGON_CHAIN_ID = 137n;
        const TOKEN_ABI = [
          'function balanceOf(address) view returns (uint256)',
          'function decimals() view returns (uint8)',
          'function symbol() view returns (string)'
        ];

        const $ = id => document.getElementById(id);
        const appPages = document.querySelectorAll('.app-page');
        const bottomNavItems = document.querySelectorAll('.bottom-nav-item');
        const connectBtn = $('connectBtn');
        const balanceAmount = $('navaaBalanceAmount');
        const balanceStatus = $('navaaBalanceStatus');
        const balanceVisibilityBtn = $('balanceVisibilityBtn');
       
        let balanceHidden = false;
        let actualBalanceText = '0.0000';
        
        const eyeOpenIcon = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/>
        <circle cx="12" cy="12" r="3"/>
        </svg>`;
        
        const eyeClosedIcon = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m3 3 18 18"/>
        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
        <path d="M9.9 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a14 14 0 0 1-3 3.8"/>
        <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 3-.5"/>
        </svg>`;

        let walletAddress = null;

        function shortAddress(address) {
          return address;
        }
        
        function showBalance(value) {
          actualBalanceText = value;
          balanceAmount.textContent = balanceHidden
            ? '••••••••'
            : actualBalanceText;
        }

        balanceVisibilityBtn.addEventListener('click', () => {
          balanceHidden = !balanceHidden;
            showBalance(actualBalanceText);

          balanceVisibilityBtn.innerHTML = balanceHidden
            ? eyeClosedIcon
            : eyeOpenIcon;
          
          balanceVisibilityBtn.setAttribute(
            'aria-label',
            balanceHidden ? 'Show balance' : 'Hide balance'
          );

          balanceVisibilityBtn.title =
            balanceHidden ? 'Show balance' : 'Hide balance';

          /* Balance status slide animation */
          const earnNotice = document.getElementById("balanceEarnNotice");
          if (earnNotice) {
            earnNotice.classList.toggle("is-collapsed", balanceHidden);
          }
        });
 
        function showStatus(message) {
          balanceStatus.textContent = message;
        }

        /*============================================
              Balance down status show for staking 
          ===========================================*/
        
function updateEarnEligibility(rawBalance, tokenDecimals) {
  const notice = document.getElementById("balanceEarnNotice");
  const message = document.getElementById("balanceEarnText");
  const icon = document.getElementById("balanceEarnIcon");
  const goButton = document.getElementById("goEarnBtn");

  if (!notice || !message || !icon) return;

  const minimum = ethers.parseUnits("1000", tokenDecimals);

  if (rawBalance >= minimum) {
    if (goButton) goButton.hidden = false;
    notice.classList.remove("is-ineligible");

    icon.textContent = "";
    message.textContent =
      "Eligible to Earn ~25.55% APR";

  } else {
    if (goButton) goButton.hidden = true;
    notice.classList.add("is-ineligible");

    const remaining = minimum - rawBalance;

    const remainingFormatted = Number(
      ethers.formatUnits(remaining, tokenDecimals)
    ).toLocaleString("en-US", {
      maximumFractionDigits: 4
    });

    icon.textContent = "";
    message.textContent =
      "Only " + remainingFormatted +
      " more Earn ~25.55% APR";
  }
}
/*========================================================*/
        
        
        async function readNavaaBalance() {
          if (!walletAddress || !window.ethereum) return;
          try {
            const walletProvider =
              new ethers.BrowserProvider(window.ethereum);
            const network = await walletProvider.getNetwork();

            if (network.chainId !== POLYGON_CHAIN_ID) {
              showBalance('—');
              showStatus('Please switch to Polygon Mainnet');
              return;
            }

            const token = new ethers.Contract(
              TOKEN_ADDRESS,
              TOKEN_ABI,
              walletProvider
            );

            const [rawBalance, decimals, symbol] =
              await Promise.all([
                token.balanceOf(walletAddress),
                token.decimals(),
                token.symbol()
              ]);

            const formatted = Number(
              ethers.formatUnits(rawBalance, decimals)
            ).toLocaleString('en-US', {
              maximumFractionDigits: 4
            });
     
            showBalance(formatted);
            updateEarnEligibility(rawBalance, decimals);
            showStatus(
              shortAddress(walletAddress) +
              ' · ' + symbol + ' balance on Polygon'
            );
          } 
          
          catch (error) {
            console.error('NAVAA balance error:', error);
            showBalance('—');
            showStatus('Unable to load NAVAA balance. Please retry.');
          }
        }

        /* NAVAA LIVE BALANCE REFRESH */
        window.addEventListener("navaa:refresh-balance", () => {
          if (walletAddress) {
            readNavaaBalance();
          }
        });

        async function connectWallet() {
          try {
            if (!window.ethereum) {
              showStatus('Open this website inside MetaMask, Trust Wallet or SafePal DApp browser.');
              return;
            }

            connectBtn.disabled = true;
            connectBtn.textContent = 'Connecting...';

            let accounts = await window.ethereum.request({
              method: 'eth_requestAccounts'
            });

            if (!accounts || !accounts.length) {
              throw new Error('No wallet account found.');
            }

            let chain = await window.ethereum.request({
              method: 'eth_chainId'
            });

            if (BigInt(chain) !== POLYGON_CHAIN_ID) {
              try {
                await window.ethereum.request({
                  method: 'wallet_switchEthereumChain',
                  params: [{ chainId: '0x89' }]
                });
              } catch (error) {
                if (error.code === 4902) {
                  await window.ethereum.request({
                    method: 'wallet_addEthereumChain',
                    params: [{
                      chainId: '0x89',
                      chainName: 'Polygon Mainnet',
                      nativeCurrency: {
                        name: 'POL',
                        symbol: 'POL',
                        decimals: 18
                      },
                      rpcUrls: ['https://polygon.drpc.org'],
                      blockExplorerUrls: ['https://polygonscan.com']
                    }]
                  });
                }
                else {
                  throw error;
                }
              }
            }

            accounts = await window.ethereum.request({
              method: 'eth_accounts'
            });
            
            walletAddress = accounts[0];
            connectBtn.textContent = shortAddress(walletAddress);
            await readNavaaBalance();
          }
          
          catch (error) {
            console.error('Wallet connection error:', error);
            showStatus(error.message || 'Wallet connection failed.');
            connectBtn.textContent = 'Connect wallet';
          }
          
          finally {
            connectBtn.disabled = false;
          }
        }
        
        connectBtn.addEventListener('click', connectWallet);
        if (window.ethereum && window.ethereum.on) {
          window.ethereum.on('accountsChanged', accounts => {
            walletAddress = accounts.length ? accounts[0] : null;
            if (!walletAddress) {
              connectBtn.textContent = 'Connect wallet';
              showBalance('0.0000');
              showStatus('Connect wallet to view your balance');
              const earnNotice = document.getElementById("balanceEarnNotice");
              const earnText = document.getElementById("balanceEarnText");
              const earnIcon = document.getElementById("balanceEarnIcon");
              if (earnNotice) earnNotice.classList.remove("is-ineligible");
              const goButton = document.getElementById("goEarnBtn");
              if (goButton) goButton.hidden = true;
              if (earnText) earnText.textContent = "Connect wallet to check your Earn eligibility.";
              if (earnIcon) earnIcon.textContent = "";
              return;
            }

            connectBtn.textContent = shortAddress(walletAddress);
            readNavaaBalance();
          });

          window.ethereum.on('chainChanged', () => {
            readNavaaBalance();
        });
      }
 
        // Restore an already-authorized wallet without a new permission prompt
        
        async function restoreWallet() {
          if (!window.ethereum) return;
          try {
            const accounts = await window.ethereum.request({
              method: 'eth_accounts'
            });
            if (accounts.length) {
              walletAddress = accounts[0];
              connectBtn.textContent = shortAddress(walletAddress);
              await readNavaaBalance();
            }
          } 
          
          catch (error) {
            console.error(error);
          }
        }

        restoreWallet();
        /* Auto-sync wallet balance */
        setInterval(() => {
          if (
            walletAddress &&
            document.visibilityState === "visible"
          ) {
            readNavaaBalance();
          }
        }, 10000);
        
         /* =================================
             NAVAA PAGE NAVIGATION SYSTEM
        ==================================== */

        function showPage(pageName, fromHistory = false) {
          const validPages = [

            'dashboard',
            'earn',
            'refer',
            'exchange',
            'positions',
            'history',
            'transfer',
            'help',
            'legal'
          ];

          if (!validPages.includes(pageName)) return;

          const currentPage = document.querySelector('.app-page.active')?.id
            ?.replace('page', '').toLowerCase();

          if (!fromHistory && currentPage !== pageName) {
            history.pushState({ navaaPage: pageName }, '', location.href);
          }

          appPages.forEach(page => {
            page.classList.remove('active');
          });

          const targetPage = document.getElementById(
            'page' + pageName.charAt(0).toUpperCase() + pageName.slice(1)
          );

          if (targetPage) {
            targetPage.classList.add('active');
          }

          bottomNavItems.forEach(button => {
            const isActive = button.dataset.pageTarget === pageName;
            button.classList.toggle('active', isActive);

            if (isActive) {
              button.setAttribute('aria-current', 'page');
            } else {
              button.removeAttribute('aria-current');
            }
          });

          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          });

          window.dispatchEvent(new CustomEvent('navaa:pagechange', {
            detail: { page: pageName }
          }));
        }

        document.getElementById('legalPageLink')?.addEventListener('click', () => showPage('legal'));
        document.getElementById('legalBackBtn')?.addEventListener('click', () => {
          if (history.state?.navaaPage) history.back();
          else showPage('help');
        });

        // Keep mobile browser Back navigation in sync with the visible app page.
        const initialPage = document.querySelector('.app-page.active')?.id?.replace('page', '').toLowerCase() || 'dashboard';
        history.replaceState({ navaaPage: initialPage }, '', location.href);
        window.addEventListener('popstate', event => {
          // Only switch pages when the history entry represents a different
          // NAVAA page. This preserves the current All Positions scroll spot.
          const pageName = event.state?.navaaPage;
          const currentPage = document.querySelector('.app-page.active')?.id
            ?.replace('page', '').toLowerCase();
          if (pageName && ['dashboard','earn','refer','exchange','positions','history','transfer','help','legal'].includes(pageName)
              && pageName !== currentPage) {
            showPage(pageName, true);
          }
        });

        // Restore the same section after a pull-to-refresh reload.
        let refreshRestorePage = null;
        try {
          refreshRestorePage = sessionStorage.getItem('navaa-refresh-page');
          if (refreshRestorePage) sessionStorage.removeItem('navaa-refresh-page');
        } catch (_) {
          // Session storage may be unavailable; keep the app usable without page restoration.
        }
        if (refreshRestorePage) {
          history.replaceState({ navaaPage: refreshRestorePage }, '', location.href);
          showPage(refreshRestorePage, true);
        }

        // Binance-inspired pull-to-refresh interaction for the app scroll area.
        const appScroller = document.querySelector('main');
        if (appScroller) {
          const pullIndicator = document.createElement('div');
          pullIndicator.className = 'navaa-pull-indicator';
          pullIndicator.setAttribute('role', 'status');
          pullIndicator.setAttribute('aria-live', 'polite');
          pullIndicator.innerHTML = `
            <span class="navaa-pull-spinner" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M20 7v5h-5M4.8 9A7.5 7.5 0 0 1 18 6.5L20 12M4 17v-5h5m6.2 3A7.5 7.5 0 0 1 6 17.5L4 12"/></svg>
            </span>
            <span class="navaa-pull-label">Pull to refresh</span>
          `;
          appScroller.prepend(pullIndicator);

          const pullLabel = pullIndicator.querySelector('.navaa-pull-label');
          const pullSpinner = pullIndicator.querySelector('.navaa-pull-spinner');
          const pullThreshold = 88;
          const maxPull = 116;
          let pullStartY = 0;
          let pullDistance = 0;
          let pullTracking = false;
          let pullRefreshing = false;

          const resetPull = () => {
            pullTracking = false;
            pullDistance = 0;
            appScroller.classList.remove('navaa-pulling', 'navaa-refreshing');
            pullIndicator.style.setProperty('--pull-progress', '0');
            pullIndicator.style.setProperty('--pull-distance', '0px');
            pullIndicator.classList.remove('is-visible', 'is-ready');
          };

          appScroller.addEventListener('touchstart', event => {
            if (pullRefreshing) return;
            if (
              appScroller.scrollTop <= 0 &&
              !document.querySelector('.fund-sheet.show') &&
              !event.target.closest('input, textarea, select, button, a, [contenteditable="true"]')
            ) {
              pullStartY = event.touches[0].clientY;
              pullDistance = 0;
              pullTracking = true;
            } else {
              pullTracking = false;
            }
          }, { passive: true });

          appScroller.addEventListener('touchmove', event => {
            if (!pullTracking || pullRefreshing) return;

            const rawDistance = event.touches[0].clientY - pullStartY;
            if (rawDistance <= 0) {
              resetPull();
              return;
            }

            event.preventDefault();
            pullDistance = Math.min(maxPull, rawDistance * 0.58);
            const progress = Math.min(1, pullDistance / pullThreshold);
            appScroller.classList.add('navaa-pulling');
            pullIndicator.classList.add('is-visible');
            pullIndicator.style.setProperty('--pull-progress', String(progress));
            pullIndicator.style.setProperty('--pull-distance', `${pullDistance}px`);
            pullIndicator.classList.toggle('is-ready', pullDistance >= pullThreshold);

            pullLabel.textContent = pullDistance >= pullThreshold
              ? 'Release to refresh'
              : 'Pull to refresh';
            pullSpinner.style.setProperty('--spinner-turn', `${progress * 270}deg`);
          }, { passive: false });

          const finishPull = () => {
            if (!pullTracking) return;
            pullTracking = false;

            if (pullDistance >= pullThreshold && !pullRefreshing) {
              pullRefreshing = true;
              const activePage = document.querySelector('.app-page.active')?.id
                ?.replace('page', '').toLowerCase() || 'dashboard';
              try {
                sessionStorage.setItem('navaa-refresh-page', activePage);
              } catch (_) {
                // Refresh still works when session storage is unavailable.
              }
              appScroller.classList.remove('navaa-pulling');
              appScroller.classList.add('navaa-refreshing');
              pullIndicator.classList.add('is-visible', 'is-ready');
              pullLabel.textContent = 'Refreshing';
              pullSpinner.style.setProperty('--spinner-turn', '0deg');
              window.setTimeout(() => location.reload(), 650);
            } else {
              resetPull();
            }
          };

          appScroller.addEventListener('touchend', finishPull, { passive: true });
          appScroller.addEventListener('touchcancel', resetPull, { passive: true });
        }

        // Referral visitors land directly on the Earn staking page.
        const incomingRef = new URLSearchParams(window.location.search).get("ref");
        if (incomingRef && /^0x[a-fA-F0-9]{40}$/.test(incomingRef)) {
          showPage("earn");
        }

        const goEarnButton = document.getElementById("goEarnBtn");
        if (goEarnButton) {
          goEarnButton.addEventListener("click", () => {
            showPage("earn");
          });
        }

        
        /*========== Bottom navigation clicks ==============*/
          bottomNavItems.forEach(button => {
          button.addEventListener('click', () => {
            showPage(button.dataset.pageTarget);

          });
        });

        /* NAVAA Help & Support topic guidance */
        const helpGuides = {
          wallet: ["Wallet & connection", "Connect using MetaMask, Trust Wallet or SafePal. NAVAA operates on Polygon Mainnet (Chain ID 137). Keep your recovery phrase private and never share it."],
          transfer: ["Send & receive NAVAA", "Use a valid Polygon wallet address when sending. Check the recipient and amount carefully before confirming the transaction in your wallet. Network gas is paid separately in POL."],
          earn: ["Earn & staking", "Review the lock period, minimum stake and claim rules in the Earn section before staking. Confirm every transaction in your wallet."],
          referral: ["Referral rewards", "Referral rewards are linked to eligible first stakes. Check the Refer section while connected to the wallet that made the referral."]
        };
        document.querySelectorAll("[data-help-topic]").forEach(button => {
          button.addEventListener("click", () => {
            const guide = helpGuides[button.dataset.helpTopic];
            const panel = document.getElementById("helpAnswer");
            if (!guide || !panel) return;
            panel.replaceChildren();
            const heading = document.createElement("h3");
            heading.textContent = guide[0];
            const paragraph = document.createElement("p");
            paragraph.textContent = guide[1];
            panel.append(heading, paragraph);
            panel.hidden = false;
          });
        });

        /* Dashboard quick-action shortcuts reuse the existing page router. */
        document.querySelectorAll('[data-dashboard-page]').forEach(button => {
          button.addEventListener('click', () => {
            showPage(button.dataset.dashboardPage);
          });
        });
        
        /*=========== Logo always opens Dashboard ==============*/
        document.getElementById('homeLogoBtn').addEventListener('click', () => {
          showPage('dashboard');
        });


        /*================================
                  Add Fund popup
        ================================*/
        $('addFundBtn').addEventListener('click', () => {
          $('fundSheet').classList.add('show');
        });

        $('closeFundSheet').addEventListener('click', () => {
          $('fundSheet').classList.remove('show');
        });

        $('fundSheet').addEventListener('click', event => {
          if (event.target === $('fundSheet')) {
            $('fundSheet').classList.remove('show');
          }
        });

        $('fundP2P').addEventListener('click', () => {
          $('fundMessage').textContent = 'P2P is coming soon.';
        });

        $('fundExchange').addEventListener('click', () => {
          $('fundSheet').classList.remove('show');
          showPage('exchange');
        });  
      })();
    

/* 04. EARN & STAKING CONTRACT LOGIC — moved verbatim from earn.js */


/* =====================================================
   NAVAA EARN — CONTRACT INTEGRATION
   Polygon Mainnet | Ethers.js v6
   Staking + Rewards + Referral + Recent History
===================================================== */

(() => {
  "use strict";

  if (window.NAVAA_EARN_INITIALIZED) return;
  window.NAVAA_EARN_INITIALIZED = true;

  const STAKE_ADDRESS = "0xE46E8b1AC4CDFAE9CF9d1D9B0BD6D1705CB5B8C9";
  const TOKEN_ADDRESS = "0x82dba663278ADF0c398c1795a31760c7a76CA932";
  const POLYGON_CHAIN_ID = 137n;

  const LOCK_SECONDS = 1825n * 86400n;
  const DAILY_RATE = 7n * 10n ** 14n; // 0.07% per day, matching the deployed contract

  // Lifetime history is read from the Polygon Blockscout indexed contract logs.
  const HISTORY_LOGS_ENDPOINT = "https://polygon.blockscout.com/api/v2/addresses/" + STAKE_ADDRESS + "/logs";
  const HISTORY_REWARD_SCAN_WINDOW = 10000;

  const TOKEN_ABI = [
    "function balanceOf(address) view returns (uint256)",
    "function allowance(address,address) view returns (uint256)",
    "function approve(address,uint256) returns (bool)",
    "function decimals() view returns (uint8)",
    "function symbol() view returns (string)"
  ];

  const STAKE_ABI = [
    "function stake(uint256 amount,address referrer)",
    "function claimStakingReward(uint256 positionId)",
    "function withdrawPrincipal(uint256 positionId)",
    "function withdrawReferralReward(uint256 amount)",

    "function positionCount(address user) view returns (uint256)",
    "function getPosition(address user,uint256 positionId) view returns (tuple(uint128 principal,uint128 accrued,uint64 started,uint64 unlocksAt,uint64 lastAccrual,bool principalWithdrawn))",
    "function previewReward(address user,uint256 positionId) view returns (uint256)",

    "function nextRewardClaimAt(address user) view returns (uint256)",
    "function availableRewardReserve() view returns (uint256)",
    "function maxStakeCapacity(address user) view returns (uint256)",

    "function totalPrincipalLocked() view returns (uint256)",
    "function totalRewardsReserved() view returns (uint256)",
    "function referralBalance(address user) view returns (uint256)",

    "function hasStaked(address user) view returns (bool)",
    "function referrerOf(address user) view returns (address)",
    "function rootReferrer() view returns (address)",
    "function paused() view returns (bool)",

    "event Staked(address indexed user,uint256 indexed positionId,uint256 amount,address indexed referrer,uint256 referralReward)",
    "event RewardClaimed(address indexed user,uint256 indexed positionId,uint256 gross,uint256 fee,uint256 net)",
    "event PrincipalWithdrawn(address indexed user,uint256 indexed positionId,uint256 gross,uint256 fee,uint256 net)",
    "event ReferralWithdrawn(address indexed user,uint256 gross,uint256 fee,uint256 net)"
  ];

  let provider = null;
  let signer = null;
  let account = null;
  let token = null;
  let staking = null;

  let decimals = 18;
  let busy = false;
  let pausedState = false;
  let walletBalanceRaw = 0n;
  let capacityRaw = 0n;
  let allowanceRaw = 0n;
  let refreshTimer = null;

  const $ = id => document.getElementById(id);

  /* =========================================
     HELPERS
  ========================================= */

  function setText(id, value) {
    const el = $(id);
    if (el) el.textContent = value;
  }

  function setStatus(message, error = false) {
    const el = $("earnStakeStatus");
    if (!el) return;

    el.textContent = message;
    el.style.color = error ? "#f6465d" : "";
  }

  function updateReferralAddressStatus() {
    const input = $("earnReferrer");
    const hint = $("earnReferrerHint");
    if (!input || !hint) return;

    input.classList.remove("is-invalid", "is-valid", "is-locked");
    const show = (message, state = "") => {
      hint.textContent = message;
      hint.className = "earn-referral-status" + (state ? " is-" + state : "");
      if (state === "invalid") input.classList.add("is-invalid");
      if (state === "valid") input.classList.add("is-valid");
      if (state === "locked") input.classList.add("is-locked");
    };

    if (canGenerateReferralLink || input.disabled) {
      show("Your first stake is already recorded. A referral address is not required.", "locked");
      return;
    }

    if (allowanceRaw > 0n) {
      input.readOnly = true;
      show("Referral address locked after token approval. It cannot be edited before staking.", "locked");
      return;
    }

    if (input.readOnly && getReferralFromUrl()) {
      show("Referral address from your invitation link is locked.", "locked");
      return;
    }

    const value = input.value.trim();
    if (!value) {
      show("Enter a Polygon wallet address for your first stake.");
      return;
    }
    if (!ethers.isAddress(value)) {
      show("Invalid wallet address. Check the address and try again.", "invalid");
      return;
    }
    if (account && ethers.getAddress(value).toLowerCase() === account.toLowerCase()) {
      show("You cannot use your own wallet address as the referrer.", "invalid");
      return;
    }
    show("Address format looks valid. Please verify it belongs to your intended referrer.", "valid");
  }

  function showEarnSuccessModal(type, amount, txHash) {
    const modal = $("earnSuccessModal");
    if (!modal) return;

    const isStake = type === "stake";
    const title = $("earnSuccessTitle");
    const message = $("earnSuccessMessage");
    const amountLabel = $("earnSuccessAmount");
    const txLink = $("earnSuccessTx");

    if (title) title.textContent = isStake ? "Staking Successful" : "Approval Successful";
    if (message) message.textContent = isStake
      ? "Your NAVAA stake has been confirmed on the Polygon network."
      : "Your NAVAA token approval has been confirmed. You can now stake your tokens.";
    if (amountLabel) {
      amountLabel.textContent = formatAmount(amount) + " NAVAA";
    }
    if (txLink) {
      txLink.href = "https://polygonscan.com/tx/" + txHash;
      txLink.hidden = !txHash;
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("earn-modal-open");
    const closeButton = $("earnSuccessClose");
    if (closeButton) closeButton.focus();
  }

  function closeEarnSuccessModal() {
    const modal = $("earnSuccessModal");
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("earn-modal-open");
  }

  const earnSuccessModal = $("earnSuccessModal");
  if (earnSuccessModal) {
    const closeButton = $("earnSuccessClose");
    if (closeButton) closeButton.addEventListener("click", closeEarnSuccessModal);
    earnSuccessModal.addEventListener("click", event => {
      if (event.target === earnSuccessModal) closeEarnSuccessModal();
    });
  }

  function setReferralStatus(message, error = false) {
    const el = $("earnReferralStatus");
    if (!el) return;

    el.textContent = message;
    el.style.color = error ? "#f6465d" : "";
  }

  function formatAmount(value, digits = 4) {
    try {
      const number = Number(ethers.formatUnits(value, decimals));

      return number.toLocaleString("en-US", {
        maximumFractionDigits: digits
      });
    } catch {
      return "0";
    }
  }

  function formatDate(timestamp) {
    const value = Number(timestamp);

    if (!value) return "Not available";

    return new Date(value * 1000).toLocaleString();
  }

  /* Dashboard-only visual estimate between on-chain reward reads.
     The contract preview remains the source of truth. */
  function shorten(address) {
    if (!address) return "—";

    return address.slice(0, 6) + "..." + address.slice(-4);
  }
   
/* REFERRAL LINK HELPERS */
let canGenerateReferralLink = false;

function getReferralFromUrl() {
  try {
    const ref = new URLSearchParams(
      window.location.search
    ).get("ref");

    if (ref && ethers.isAddress(ref)) {
      return ethers.getAddress(ref);
    }
  } catch (error) {
    console.warn("Invalid referral URL:", error);
  }

  return "";
}

function getReferralLink() {
  if (!account || !canGenerateReferralLink) return "";

  const url = new URL(
    window.location.pathname,
    window.location.origin
  );

  url.searchParams.set("ref", account);

  return url.toString();
}
/*=====================*/
   

  function showError(error) {
    console.error("NAVAA Earn Error:", error);

    const message =
      error?.shortMessage ||
      error?.reason ||
      error?.info?.error?.message ||
      error?.message ||
      "Something went wrong.";

    if (/user rejected|user denied/i.test(message)) {
      return "Transaction cancelled in wallet.";
    }

    if (/insufficient funds/i.test(message)) {
      return "Insufficient POL for gas fees.";
    }

    if (/network|chain/i.test(message)) {
      return "Please select Polygon Mainnet.";
    }

    if (/execution reverted/i.test(message)) {
      return "Contract rejected this transaction. Check the amount, referral, reserve and cooldown.";
    }

    return message;
  }

  function setBusy(value) {
    busy = value;

    [
      "earnApproveBtn",
      "earnStakeBtn",
      "earnWithdrawReferralBtn"
    ].forEach(id => {
      const el = $(id);
      if (el) el.disabled = value;
    });

    const copy = $("earnCopyReferralBtn");
     if (copy) {
        copy.disabled = value || !account || !canGenerateReferralLink;
     }

    document.querySelectorAll(".position-card-actions button, .positions-staking-actions button").forEach(button => {
      button.disabled = value || button.dataset.contractReady !== "true";
    });
  }

  function parseAmount(value) {
    if (!value || !String(value).trim()) {
      throw new Error("Enter a NAVAA amount.");
    }

    if (!/^\d+(\.\d+)?$/.test(String(value).trim())) {
      throw new Error("Enter a valid amount.");
    }

    return ethers.parseUnits(String(value).trim(), decimals);
  }

  function currentTime() {
    return BigInt(Math.floor(Date.now() / 1000));
  }

  function createElement(tag, className, text) {
    const el = document.createElement(tag);

    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;

    return el;
  }

  function emptyState(title, description) {
    const box = createElement("div", "earn-empty-state");

    box.append(
      createElement("strong", "", title),
      createElement("p", "", description)
    );

    return box;
  }

  /* =========================================
     WALLET CONNECTION
  ========================================= */

  async function connectEarnWallet() {
    if (!window.ethereum) {
      throw new Error(
        "Open NAVAA inside MetaMask, Trust Wallet or SafePal."
      );
    }

    if (!window.ethers) {
      throw new Error("Ethers.js failed to load.");
    }

    provider = new ethers.BrowserProvider(
      window.ethereum,
      "any"
    );

    const accounts = await window.ethereum.request({
      method: "eth_accounts"
    });

    if (!accounts || !accounts.length) {
      account = null;
      signer = null;
      token = null;
      staking = null;

      return false;
    }

    const network = await provider.getNetwork();

    if (network.chainId !== POLYGON_CHAIN_ID) {
      throw new Error("Please switch to Polygon Mainnet.");
    }

    account = ethers.getAddress(accounts[0]);

    signer = await provider.getSigner();

    token = new ethers.Contract(
      TOKEN_ADDRESS,
      TOKEN_ABI,
      signer
    );

    staking = new ethers.Contract(
      STAKE_ADDRESS,
      STAKE_ABI,
      signer
    );

    decimals = Number(await token.decimals());

    return true;
  }

  function resetDashboard() {
    [
      "earnTotalStaked",
      "earnTotalRewards",
      "earnAvailableBalance",
      "earnActivePositions",
      "earnAccruedRewards",
      "earnNextClaim",
      "earnReferralBalance"
    ].forEach(id => setText(id, "—"));

    setText("dashboardTotalStaked", "—");
    setText("dashboardPendingRewards", "—");
    setText("dashboardActivePositions", "—");
    setText("dashboardReferralRewards", "Connect wallet to view rewards");
    setText("earnWalletBalance", "—");
    setAmountHint("");
    setText("earnPositionCount", "0");

    const history = $("earnHistoryList");
    if (history) {
      history.replaceChildren(
        emptyState(
          "Connect your wallet",
          "Your staking activity will appear here."
        )
      );
    }

    canGenerateReferralLink = false;
    const referral = $("earnReferralLink");
    if (referral) referral.value = "";

    [
      "earnApproveBtn",
      "earnStakeBtn",
      "earnWithdrawReferralBtn",
      "earnCopyReferralBtn"
    ].forEach(id => {
      const el = $(id);
      if (el) el.disabled = true;
    });
  }

  /* =========================================
     STAKE FORM VALIDATION
  ========================================= */

  function openEarnTopUpSheet() {
    const sheet = $("earnTopupSheet");
    if (sheet) sheet.classList.add("show");
  }

  function setAmountHint(message = "", type = "error", shortfall = null) {
    const hint = $("earnAmountHint");
    if (!hint) return;

    hint.replaceChildren();
    const hasShortfall = shortfall !== null;
    hint.dataset.type = (message || hasShortfall) ? type : "";
    hint.hidden = !(message || hasShortfall);

    if (!message && !hasShortfall) return;

    if (hasShortfall) {
      const text = document.createElement("span");
      text.textContent = "You need " + formatAmount(shortfall) + " NAVAA ";
      const topUp = document.createElement("button");
      topUp.type = "button";
      topUp.id = "earnTopUpLink";
      topUp.textContent = "+ TOP UP";
      topUp.addEventListener("click", openEarnTopUpSheet);
      hint.append(text, topUp);
      return;
    }

    hint.textContent = message;
  }

  async function updateStakeButtons() {
    const input = $("earnStakeAmount");
    const approveButton = $("earnApproveBtn");
    const stakeButton = $("earnStakeBtn");

    if (!input || !approveButton || !stakeButton) return;

    const raw = String(input.value || "").trim();
    approveButton.disabled = true;
    stakeButton.disabled = true;

    if (!account || !token || !staking) {
      setAmountHint(raw ? "Please connect your wallet." : "");
      return;
    }

    if (!raw) {
      setAmountHint("");
      return;
    }

    if (!/^\d+(\.\d+)?$/.test(raw)) {
      setAmountHint("Please enter a valid amount.");
      return;
    }

    let amount;
    try {
      amount = parseAmount(raw);
    } catch {
      setAmountHint("Please enter a valid amount.");
      return;
    }

    if (amount === 0n) {
      setAmountHint("Please enter a valid amount.");
      return;
    }

    if (amount < ethers.parseUnits("1000", decimals)) {
      setAmountHint("The amount cannot be lower than 1,000 NAVAA.");
      return;
    }

    if (amount > capacityRaw) {
      setAmountHint(
        "Maximum stake limit: " + formatAmount(capacityRaw) + " NAVAA.",
        "warning"
      );
      return;
    }

    if (amount > walletBalanceRaw) {
      setAmountHint(
        "",
        "warning",
        amount - walletBalanceRaw
      );
      return;
    }

    if (pausedState) {
      setAmountHint("Staking is currently paused.");
      return;
    }

    if (busy) {
      setAmountHint("Please wait for the current transaction to finish.", "warning");
      return;
    }

    setAmountHint("");
    approveButton.disabled = allowanceRaw >= amount;
    stakeButton.disabled = allowanceRaw < amount;
  }

  /* =========================================
     MAX BUTTON
  ========================================= */

  function setupMaxButton() {
    const button = $("earnMaxBtn");
    if (!button) return;

    button.onclick = () => {
      if (!account) {
        setStatus("Connect your wallet first.", true);
        return;
      }

      const max = walletBalanceRaw < capacityRaw
        ? walletBalanceRaw
        : capacityRaw;

      const input = $("earnStakeAmount");

      if (input) {
        input.value = ethers.formatUnits(max, decimals);
        updateStakeButtons();
        if (walletBalanceRaw > capacityRaw) {
          setAmountHint(
            "Maximum stake limit: " + formatAmount(capacityRaw) + " NAVAA.",
            "warning"
          );
        } else {
          setAmountHint("");
        }
      }
    };
  }

  /* =========================================
     DASHBOARD READS
  ========================================= */

     async function refreshDashboard() {
    if (!account || !token || !staking) {
      showConnectState();
      return;
    }

    try {
      decimals = await token.decimals().catch(() => 18);

      const reads = await Promise.allSettled([
        token.balanceOf(account),
        staking.availableRewardReserve(),
        staking.totalPrincipalLocked(),
        staking.totalRewardsReserved(),
        staking.positionCount(account),
        staking.referralBalance(account),
        staking.maxStakeCapacity(account),
        staking.hasStaked(account),
        staking.nextRewardClaimAt(account),
        staking.paused(),
        token.allowance(account, STAKE_ADDRESS),
        staking.rootReferrer()
      ]);

      const getValue = (index, fallback = null) =>
        reads[index].status === "fulfilled"
          ? reads[index].value
          : fallback;

      const walletBalance = getValue(0);
      const reserve = getValue(1);
      const totalStaked = getValue(2);
      const totalRewards = getValue(3);
      const count = getValue(4);
      const referralAmount = getValue(5);
      const capacity = getValue(6);
      const alreadyStaked = getValue(7);

      const nextClaim = getValue(8);
      const isPaused = getValue(9);
       const allowance = getValue(10);
      const rootReferrer = getValue(11);

      canGenerateReferralLink = alreadyStaked === true;
        setText("dashboardReferralRewards", referralAmount === null ? "Reward balance unavailable" : formatAmount(referralAmount) + " NAVAA available");

/* Sync live blockchain values */
walletBalanceRaw = walletBalance ?? 0n;
capacityRaw = capacity ?? 0n;
allowanceRaw = allowance ?? 0n;
pausedState = isPaused === true;

      setText(
        "earnWalletBalance",
        walletBalance === null
          ? "Read error"
          : formatAmount(walletBalance) + " NAVAA"
      );

      setText(
        "earnAvailableBalance",
        reserve === null ? "Read error" : formatAmount(reserve) + " NAVAA"
      );

      setText(
        "earnTotalStaked",
        totalStaked === null ? "Read error" : formatAmount(totalStaked) + " NAVAA"
      );

      setText(
        "earnTotalRewards",
        totalRewards === null ? "Read error" : formatAmount(totalRewards) + " NAVAA"
      );

      setText(
        "earnActivePositions",
        count === null ? "Read error" : count.toString()
      );

      setText(
        "earnReferralBalance",
        referralAmount === null
          ? "Read error"
          : formatAmount(referralAmount) + " NAVAA"
      );

      const input = $("earnStakeAmount");

      if (input) {
        input.dataset.walletBalance =
          walletBalance === null ? "0" : ethers.formatUnits(walletBalance, decimals);

        input.dataset.maxCapacity =
          capacity === null ? "0" : ethers.formatUnits(capacity, decimals);

        input.dataset.alreadyStaked =
          alreadyStaked === true ? "true" : "false";
      }

      const maxStake =
        walletBalance !== null && capacity !== null
          ? (walletBalance < capacity ? walletBalance : capacity)
          : 0n;

      const maxButton = $("earnMaxBtn");

      if (maxButton) {
        maxButton.onclick = () => {
          if (input) {
            input.value = ethers.formatUnits(maxStake, decimals);
            updateStakeButtons();
            if (walletBalance !== null && capacity !== null && walletBalance > capacity) {
              setAmountHint(
                "Maximum stake limit: " + formatAmount(capacity) + " NAVAA.",
                "warning"
              );
            } else {
              setAmountHint("");
            }
          }
        };
      }

    

       const referralInput = $("earnReferrer");

    if (referralInput) {
      if (alreadyStaked === true) {
        referralInput.value = "";
        referralInput.placeholder = "Not required for subsequent stakes";
        referralInput.disabled = true;
        referralInput.readOnly = true;
      } else {
        referralInput.disabled = false;
        referralInput.placeholder = "Enter referrer's wallet address";

        const incomingReferral = getReferralFromUrl();
        const validIncomingReferral =
          incomingReferral &&
          incomingReferral.toLowerCase() !== account.toLowerCase();

        if (validIncomingReferral) {
          referralInput.value = incomingReferral;
          referralInput.readOnly = true;
        } else {
          if (!referralInput.value.trim() && rootReferrer && ethers.isAddress(rootReferrer)) {
            const ownerReferral = ethers.getAddress(rootReferrer);
            if (ownerReferral.toLowerCase() !== account.toLowerCase()) {
              referralInput.value = ownerReferral;
            }
          }
          referralInput.readOnly = allowanceRaw > 0n;
        }
      }
      updateReferralAddressStatus();
    }


       

     

       const referralAddress = $("earnReferralLink");
       if (referralAddress) {
          referralAddress.value = getReferralLink();
       }

       const copyReferralButton = $("earnCopyReferralBtn");
       if (copyReferralButton) {
          copyReferralButton.disabled = !account || !canGenerateReferralLink || busy;
       }

      if (nextClaim !== null) {
        const claimDate = Number(nextClaim);

        setText(
          "earnNextClaim",
          claimDate > Math.floor(Date.now() / 1000)
            ? formatDate(claimDate)
            : "Available now"
        );
      } else {
        setText("earnNextClaim", "Read error");
      }

      if (count !== null) {
        await refreshDashboardStakingMetrics(count);
      } else {
        setText("dashboardTotalStaked", "Read error");
        setText("dashboardPendingRewards", "Read error");
        setText("dashboardActivePositions", "Read error");
      }

      // Load the dedicated position cards whenever the All Positions page is open.
      if (count !== null && $("pagePositions")?.classList.contains("active")) {
        await renderAllPositions(count, nextClaim);
      }



      const referralButton = $("earnWithdrawReferralBtn");

      if (referralButton) {
        referralButton.disabled =
          referralAmount === null || referralAmount === 0n;
      }

      updateStakeButtons();

      const failedReads = reads.filter(
        result => result.status === "rejected"
      ).length;

      if (failedReads > 0) {
        setStatus(
          failedReads + " contract read(s) failed. Other available data is shown.",
          true
        );
        console.error("NAVAA Earn failed reads:", reads);
      } else if (isPaused === true) {
        setStatus("Staking is currently paused by the contract owner.", true);
      } else {
        setStatus("Wallet and staking data updated.");
      }

    } catch (error) {
      console.error("NAVAA Earn dashboard error:", error);
      setStatus(showError(error), true);
    }
  }
  

  /* =========================================
     DEDICATED ALL POSITIONS PAGE
  ========================================= */

  let allPositionsBalanceHidden = false;
  let positionsTotalNavaa = 0;
  let positionsTotalAvailable = false;
  let positionsBalanceCurrency = "NAVAA";
  let positionsPolPerNavaa = null;
  let positionsPolUsd = null;
  let positionsUsdInr = null;
  const positionsEyeOpenIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';



  const positionsEyeClosedIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 3 18 18"/><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a14 14 0 0 1-3 3.8"/><path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 3-.5"/></svg>';

  function formatPositionsValue(value, currency) {
    if (!Number.isFinite(value)) return "—";
    const digits = currency === "NAVAA" ? 4 : currency === "INR" ? 2 : 4;
    return value.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  }

  function getPositionsCurrencyValue() {
    if (positionsBalanceCurrency === "NAVAA") return positionsTotalNavaa;
    if (positionsPolPerNavaa === null || positionsPolUsd === null || positionsUsdInr === null) return null;
    const polValue = positionsTotalNavaa * positionsPolPerNavaa;
    if (positionsBalanceCurrency === "POL") return polValue;
    if (positionsBalanceCurrency === "USDT") return polValue * positionsPolUsd;
    return polValue * positionsPolUsd * positionsUsdInr;
  }

  function updatePositionsHoldingUsdtValues() {
    document.querySelectorAll("#positionsHoldingStatus .positions-holding-usdt").forEach(value => {
      value.style.display = "block";
      if (positionsPolPerNavaa === null || positionsPolUsd === null) {
        value.textContent = "— USDT";
        return;
      }
      try {
        const principal = Number(ethers.formatUnits(BigInt(value.dataset.principalRaw || "0"), 18));
        const usdt = principal * positionsPolPerNavaa * positionsPolUsd;
        value.textContent = Number.isFinite(usdt)
          ? formatPositionsValue(usdt, "USDT") + " USDT"
          : "— USDT";
      } catch (_) {
        value.textContent = "— USDT";
      }
    });
  }

  function updatePositionsTotal() {
    updatePositionsHoldingUsdtValues();
    const amount = $("allPositionsTotalStaked");
    const inr = $("allPositionsApproxInr");
    const currencyValue = getPositionsCurrencyValue();
    if (amount) {
      amount.textContent = allPositionsBalanceHidden
        ? "••••••••"
        : !positionsTotalAvailable || currencyValue === null ? "—" : formatPositionsValue(currencyValue, positionsBalanceCurrency);
    }
    if (inr) {
      const inrValue = positionsPolPerNavaa !== null && positionsPolUsd !== null && positionsUsdInr !== null
        ? positionsTotalNavaa * positionsPolPerNavaa * positionsPolUsd * positionsUsdInr
        : null;
      inr.textContent = allPositionsBalanceHidden
        ? "≈ ₹••••"
        : inrValue === null ? "≈ ₹—" : "≈ ₹" + formatPositionsValue(inrValue, "INR");
    }
  }

  async function refreshPositionsValuation() {
    try {
      const provider = new ethers.JsonRpcProvider("https://polygon.drpc.org");
      const exchange = new ethers.Contract(
        "0xf31f82837b89f4d9a37b8e700cb175893766dd8f",
        ["function buyRate() view returns (uint256)"],
        provider
      );
      const [rawRate, marketResponse, fxResponse] = await Promise.all([
        exchange.buyRate(),
        fetch("https://api.coingecko.com/api/v3/simple/price?ids=polygon-ecosystem-token&vs_currencies=usd"),
        fetch("https://open.er-api.com/v6/latest/USD")
      ]);
      if (!marketResponse.ok || !fxResponse.ok) throw new Error("Market valuation feed unavailable");
      const [market, fx] = await Promise.all([marketResponse.json(), fxResponse.json()]);
      const polPerNavaa = Number(ethers.formatUnits(rawRate, 18));
      const polUsd = Number(market?.["polygon-ecosystem-token"]?.usd);
      const usdInr = Number(fx?.rates?.INR);
      if (!(polPerNavaa > 0) || !(polUsd > 0) || !(usdInr > 0)) throw new Error("Invalid valuation feed");
      positionsPolPerNavaa = polPerNavaa;
      positionsPolUsd = polUsd;
      positionsUsdInr = usdInr;
      updatePositionsTotal();
    } catch (error) {
      console.warn("NAVAA position valuation unavailable:", error);
      updatePositionsTotal();
    }
  }

  const positionsCurrencyButton = $("positionsCurrencyButton");
  const positionsCurrencyMenu = $("positionsCurrencyMenu");
  function setPositionsCurrency(currency) {
    if (!["NAVAA", "USDT", "POL", "INR"].includes(currency)) return;
    positionsBalanceCurrency = currency;
    const label = $("positionsCurrencyLabel");
    if (label) label.textContent = currency;
    positionsCurrencyMenu?.querySelectorAll("[data-position-currency]").forEach(option => {
      const selected = option.dataset.positionCurrency === currency;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-checked", selected ? "true" : "false");
      const tick = option.querySelector(".positions-currency-tick");
      if (tick) tick.textContent = selected ? "✓" : "";
    });
    positionsCurrencyButton?.setAttribute("aria-expanded", "false");
    if (positionsCurrencyMenu) positionsCurrencyMenu.hidden = true;
    updatePositionsTotal();
  }
  positionsCurrencyButton?.addEventListener("click", event => {
    event.stopPropagation();
    const open = positionsCurrencyMenu?.hidden ?? true;
    if (positionsCurrencyMenu) positionsCurrencyMenu.hidden = !open;
    positionsCurrencyButton.setAttribute("aria-expanded", open ? "true" : "false");
  });
  positionsCurrencyMenu?.querySelectorAll("[data-position-currency]").forEach(option => {
    option.addEventListener("click", () => setPositionsCurrency(option.dataset.positionCurrency));
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".positions-currency-picker")) {
      if (positionsCurrencyMenu) positionsCurrencyMenu.hidden = true;
      positionsCurrencyButton?.setAttribute("aria-expanded", "false");
    }
  });
  setPositionsCurrency("NAVAA");
  refreshPositionsValuation();
  window.setInterval(refreshPositionsValuation, 300000);
  const positionsEyeButton = $("positionsBalanceVisibilityBtn");
  if (positionsEyeButton) {
    positionsEyeButton.addEventListener("click", () => {
      allPositionsBalanceHidden = !allPositionsBalanceHidden;
      updatePositionsTotal();
      positionsEyeButton.innerHTML = allPositionsBalanceHidden ? positionsEyeClosedIcon : positionsEyeOpenIcon;
      positionsEyeButton.setAttribute("aria-label", allPositionsBalanceHidden ? "Show total staked balance" : "Hide total staked balance");
      positionsEyeButton.title = allPositionsBalanceHidden ? "Show balance" : "Hide balance";
    });
  }
  $("positionsRedeemBtn")?.addEventListener("click", () => {
    $("positionsAssetAccordion")?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("positionsBorrowBtn")?.addEventListener("click", () => {
    setText("allPositionsNote", "Borrow is coming soon. Your existing staking positions and contract functions are unchanged.");
  });

  let positionsAssetLiveTimer = null;

  function formatPositionsActionCountdown(target, now) {
    const seconds = Math.max(0, Math.floor(Number(target) - now));
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainder = seconds % 60;
    if (days > 0) return days + "d " + hours + "h";
    if (hours > 0) return hours + "h " + minutes + "m";
    if (minutes > 0) return minutes + "m " + remainder + "s";
    return remainder + "s";
  }

  function updatePositionsActionStates(root, now = Math.floor(Date.now() / 1000)) {
    root.querySelectorAll(".positions-staking-redeem").forEach(button => {
      const unlockAt = Number(button.dataset.unlockAt || 0);
      const withdrawn = button.dataset.withdrawn === "true";
      const ready = !withdrawn && unlockAt > 0 && unlockAt <= now;
      button.dataset.contractReady = String(ready);
      button.disabled = busy || !ready;
      if (withdrawn) {
        button.textContent = "Redeemed ✓";
        button.title = "Principal has already been redeemed.";
      } else if (ready) {
        button.textContent = "Redeem";
        button.title = "Your 1,825-day lock period is complete. Principal withdrawal is available.";
      } else if (unlockAt > now) {
        const countdown = formatPositionsActionCountdown(unlockAt, now);
        button.textContent = "Redeem · " + countdown;
        button.title = "Redeem becomes available in " + countdown + ".";
      } else {
        button.textContent = "Redeem unavailable";
        button.title = "The position unlock date could not be read.";
      }
      button.setAttribute("aria-label", button.title);
    });

    root.querySelectorAll(".positions-staking-claim").forEach(button => {
      const rewardAvailable = button.dataset.rewardAvailable === "true";
      const nextClaimAt = button.dataset.nextClaimAt;
      const nextClaim = nextClaimAt === "" ? null : Number(nextClaimAt);
      const ready = rewardAvailable && nextClaim !== null && Number.isFinite(nextClaim) && nextClaim <= now;
      button.dataset.contractReady = String(ready);
      button.disabled = busy || !ready;
      if (!rewardAvailable) {
        button.textContent = "No reward yet";
        button.title = "There is no claimable staking reward for this position yet.";
      } else if (nextClaim === null || !Number.isFinite(nextClaim)) {
        button.textContent = "Claim status unavailable";
        button.title = "The contract cooldown could not be read. Refresh your positions.";
      } else if (ready) {
        button.textContent = "Claim";
        button.title = "Your reward is available to claim.";
      } else {
        const countdown = formatPositionsActionCountdown(nextClaim, now);
        button.textContent = "Claim · " + countdown;
        button.title = "Your next reward claim becomes available in " + countdown + ".";
      }
      button.setAttribute("aria-label", button.title);
    });
  }

  function updatePositionsAssetLiveValues() {
    const roots = document.querySelectorAll("#positionsAssetAccordion, #positionsHoldingStatus");
    if (!roots.length) return;
    const now = Math.floor(Date.now() / 1000);
    roots.forEach(root => {
      root.querySelectorAll(".positions-asset-cumulative").forEach(value => {
        try {
          const principal = BigInt(value.dataset.principalRaw || "0");
          const baseReward = BigInt(value.dataset.baseRewardRaw || "0");
          const baseTime = Number(value.dataset.baseTime || now);
          const unlockTime = Number(value.dataset.unlockTime || now);
          const withdrawn = value.dataset.withdrawn === "true";
          const accrualEnd = withdrawn ? baseTime : Math.min(now, unlockTime);
          const elapsed = BigInt(Math.max(0, accrualEnd - baseTime));
          const growth = principal * DAILY_RATE * elapsed / (10n ** 18n * 86400n);
          value.textContent = formatAmount(baseReward + growth, 10);
        } catch (error) {
          console.warn("NAVAA live cumulative interest update failed:", error);
        }
      });
      root.querySelectorAll(".positions-staking-reserve-reward").forEach(value => {
        try {
          const totalReward = BigInt(value.dataset.totalRewardRaw || "0");
          const cumulative = value.closest(".positions-asset-group")
            ?.querySelector(".positions-asset-cumulative");
          if (!cumulative || value.dataset.historyAvailable !== "true") {
            value.textContent = "—";
            return;
          }
          const cumulativeRaw = BigInt(cumulative.dataset.baseRewardRaw || "0");
          const principal = BigInt(cumulative.dataset.principalRaw || "0");
          const baseTime = Number(cumulative.dataset.baseTime || now);
          const unlockTime = Number(cumulative.dataset.unlockTime || now);
          const withdrawn = cumulative.dataset.withdrawn === "true";
          const accrualEnd = withdrawn ? baseTime : Math.min(now, unlockTime);
          const elapsed = BigInt(Math.max(0, accrualEnd - baseTime));
          const growth = principal * DAILY_RATE * elapsed / (10n ** 18n * 86400n);
          const claimedRaw = BigInt(value.dataset.claimedRaw || "0");
          const accruedTotal = cumulativeRaw + growth + claimedRaw;
          value.textContent = formatAmount(totalReward > accruedTotal ? totalReward - accruedTotal : 0n, 10);
        } catch (error) {
          console.warn("NAVAA live reserve reward update failed:", error);
        }
      });
      root.querySelectorAll(".positions-asset-locked-days[data-started]").forEach(value => {
        const started = Number(value.dataset.started || now);
        const elapsedDays = Math.min(1825, Math.max(0, Math.floor((now - started) / 86400)));
        value.textContent = elapsedDays + "/1825 Days";
      });
      updatePositionsActionStates(root, now);
    });
  }

  function renderPositionsAssetAccordion(holdings, totalStakedText) {
    if (positionsAssetLiveTimer) {
      clearInterval(positionsAssetLiveTimer);
      positionsAssetLiveTimer = null;
    }
    // The legacy By assets accordion is removed; keep the individual holding cards
    // as the single source of the visible position details.
    renderMyHoldingStatus(holdings);
    if (!account || !holdings.length) return;
    updatePositionsAssetLiveValues();
    positionsAssetLiveTimer = window.setInterval(updatePositionsAssetLiveValues, 1000);
  }

  function renderMyHoldingStatus(holdings) {
    const root = $("positionsHoldingStatus");
    if (!root) return;
    root.replaceChildren();
    if (!account) {
      root.appendChild(createElement("div", "positions-assets-empty", "Connect wallet to view your holdings."));
      return;
    }
    if (!holdings.length) {
      root.appendChild(createElement("div", "positions-assets-empty", "No NAVAA holdings yet."));
      return;
    }
    for (const holding of holdings) {
      const group = createElement("section", "positions-asset-group positions-holding-card");
      const header = createElement("div", "positions-asset-toggle positions-holding-toggle");
      const identity = createElement("span", "positions-asset-identity");
      const logo = createElement("img", "positions-asset-logo");
      logo.src = "./input-logo.png";
      logo.alt = "NAVAA";
      logo.loading = "lazy";
      const name = createElement("span", "positions-asset-name");
      name.append(createElement("strong", "", "NAVAA"));
      identity.append(logo, name);
      const amountWrap = createElement("span", "positions-holding-amount-wrap");
      const amount = createElement("strong", "positions-asset-total", holding.principal);
      const usdtValue = createElement("small", "positions-holding-usdt", "— USDT");
      usdtValue.dataset.principalRaw = holding.principalRaw;
      amountWrap.append(amount, usdtValue);
      header.append(identity, amountWrap);

      const summary = createElement("div", "positions-holding-summary");
      const lockedRow = createElement("div", "positions-asset-metric-row positions-asset-locked-row");
      const lockedLabelGroup = createElement("span", "positions-asset-metric-label-group");
      lockedLabelGroup.append(createElement("span", "positions-asset-metric-label", "Locked"));
      const lockedDays = createElement("small", "positions-asset-locked-days", "0/1825 Days");
      lockedDays.dataset.started = holding.startedAt;
      lockedLabelGroup.append(lockedDays);
      lockedRow.append(lockedLabelGroup, createElement("strong", "positions-asset-metric-value", holding.principal));
      const aprRow = createElement("div", "positions-asset-metric-row");
      aprRow.append(createElement("span", "positions-asset-metric-label", "APR"),
        createElement("strong", "positions-asset-metric-value", "≈25.55%"));
      const interestRow = createElement("div", "positions-asset-metric-row");
      const cumulative = createElement("strong", "positions-asset-metric-value positions-asset-cumulative", "0");
      cumulative.dataset.principalRaw = holding.principalRaw;
      cumulative.dataset.baseRewardRaw = holding.cumulativeRaw;
      cumulative.dataset.baseTime = holding.liveBaseTime;
      cumulative.dataset.unlockTime = holding.unlocksAt;
      cumulative.dataset.withdrawn = String(holding.withdrawn);
      const interestLabel = createElement("span", "positions-asset-metric-label-group");
      interestLabel.append(
        createElement("span", "positions-asset-metric-label", "Cumulative Interest"),
        createElement("small", "positions-asset-locked-days", "0.07% Daily")
      );
      interestRow.append(interestLabel, cumulative);
      summary.append(lockedRow, aprRow, interestRow);

      const detailsToggle = createElement("button", "positions-staking-details-toggle");
      const detailsId = "positionsStakingDetails" + holding.number;
      detailsToggle.type = "button";
      detailsToggle.setAttribute("aria-expanded", "false");
      detailsToggle.setAttribute("aria-controls", detailsId);
      detailsToggle.append(createElement("span", "positions-staking-details-label", "Staking Details"));
      const chevron = createElement("span", "positions-staking-details-chevron");
      chevron.setAttribute("aria-hidden", "true");
      chevron.innerHTML = '<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
      detailsToggle.appendChild(chevron);

      const details = createElement("div", "positions-staking-details");
      details.id = detailsId;
      details.hidden = true;
      const startRow = createElement("div", "positions-staking-date-row");
      startRow.append(createElement("span", "positions-staking-date-label", "Staking Date"),
        createElement("strong", "positions-staking-date-value", formatDate(holding.startedAt)));
      const endRow = createElement("div", "positions-staking-date-row");
      endRow.append(createElement("span", "positions-staking-date-label", "Interest End Date"),
        createElement("strong", "positions-staking-date-value", formatDate(holding.unlocksAt)));
      const reserveRow = createElement("div", "positions-staking-date-row");
      const reserveValue = createElement("strong", "positions-staking-date-value positions-staking-reserve-reward",
        holding.claimedHistoryAvailable
          ? formatAmount(BigInt(holding.totalRewardRaw) > (BigInt(holding.cumulativeRaw) + BigInt(holding.claimedRaw))
              ? BigInt(holding.totalRewardRaw) - BigInt(holding.cumulativeRaw) - BigInt(holding.claimedRaw) : 0n, 10)
          : "—");
      reserveValue.dataset.totalRewardRaw = holding.totalRewardRaw;
      reserveValue.dataset.claimedRaw = holding.claimedRaw;
      reserveValue.dataset.historyAvailable = String(holding.claimedHistoryAvailable);
      reserveRow.append(createElement("span", "positions-staking-date-label", "Reserve Reward"), reserveValue);
      const claimedRow = createElement("div", "positions-staking-date-row");
      claimedRow.append(
        createElement("span", "positions-staking-date-label", "Claimed"),
        createElement("strong", "positions-staking-date-value",
          holding.claimedHistoryAvailable ? formatAmount(BigInt(holding.claimedRaw), 10) : "—")
      );
      const actions = createElement("div", "positions-staking-actions");
      const redeem = createElement("button", "positions-staking-action positions-staking-redeem", "Redeem");
      redeem.type = "button";
      redeem.dataset.unlockAt = holding.unlocksAt;
      redeem.dataset.withdrawn = String(holding.withdrawn);
      redeem.addEventListener("click", () => withdrawPrincipal(BigInt(holding.number) - 1n));
      const claim = createElement("button", "positions-staking-action positions-staking-claim", "Claim");
      claim.type = "button";
      claim.dataset.rewardAvailable = String(BigInt(holding.rewardRaw) > 0n);
      claim.dataset.nextClaimAt = holding.nextClaimAt === null ? "" : holding.nextClaimAt;
      claim.addEventListener("click", () => claimStakingReward(BigInt(holding.number) - 1n));
      actions.append(redeem, claim);
      details.append(startRow, endRow, reserveRow, claimedRow);

      detailsToggle.addEventListener("click", () => {
        const expanded = detailsToggle.getAttribute("aria-expanded") === "true";
        detailsToggle.setAttribute("aria-expanded", String(!expanded));
        details.hidden = expanded;
        group.classList.toggle("is-expanded", !expanded);
      });

      group.append(header, summary, detailsToggle, details, actions);
      updatePositionsActionStates(group);
      root.appendChild(group);
    }
  }

  async function renderAllPositions(count, nextClaim) {
    const box = $("allPositionsList");
    if (!box) return;
    if (!account || !staking || !provider) {
      positionsTotalAvailable = false;
      positionsTotalNavaa = 0;
      box.replaceChildren(emptyState("Connect your wallet", "Connect a Polygon wallet to load your staking positions."));
      setText("allPositionsCount", "—");
      if (positionsEyeButton) positionsEyeButton.dataset.actualValue = "—";
      updatePositionsTotal("—");
      renderPositionsAssetAccordion([], "—");
      return;
    }
    box.replaceChildren(createElement("div", "account-loading", "Loading your on-chain positions..."));
    try {
      const total = count ?? await staking.positionCount(account);
      if (total === 0n) {
        positionsTotalAvailable = true;
        positionsTotalNavaa = 0;
        box.replaceChildren(emptyState("No staking positions yet", "Once you stake at least 1,000 NAVAA, each position will appear here separately."));
        setText("allPositionsCount", "0");
        if (positionsEyeButton) positionsEyeButton.dataset.actualValue = "0";
        updatePositionsTotal("0");
        renderPositionsAssetAccordion([], "0");
        return;
      }
      const claimedByPosition = new Map();
      const grossClaimedByPosition = new Map();
      const positionCount = Number(total);
      if (!Number.isSafeInteger(positionCount) || positionCount < 0) throw new Error("Invalid staking position count");
      const claimedEventsPromise = (async () => {
        const events = [];
        const seen = new Set();
        let rpcAvailable = false;
        try {
          const latestBlock = await provider.getBlockNumber();
          const eventTopic = staking.interface.getEvent("RewardClaimed").topicHash;
          const userTopic = ethers.zeroPadValue(ethers.getAddress(account), 32);
          const ranges = [];
          for (let fromBlock = 0; fromBlock <= latestBlock; fromBlock += HISTORY_REWARD_SCAN_WINDOW) {
            ranges.push([fromBlock, Math.min(latestBlock, fromBlock + HISTORY_REWARD_SCAN_WINDOW - 1)]);
          }
          for (let i = 0; i < ranges.length; i += 4) {
            const batch = await Promise.all(ranges.slice(i, i + 4).map(([fromBlock, toBlock]) =>
              provider.getLogs({
                address: STAKE_ADDRESS,
                topics: [eventTopic, userTopic],
                fromBlock,
                toBlock
              })
            ));
            for (const chunk of batch) {
              for (const log of chunk) {
                const parsed = staking.interface.parseLog({ topics: log.topics, data: log.data });
                if (!parsed || parsed.name !== "RewardClaimed") continue;
                const user = String(parsed.args.user ?? parsed.args[0] ?? "").toLowerCase();
                if (user !== String(account).toLowerCase()) continue;
                const key = String(log.transactionHash || "") + ":" + String(log.index ?? log.logIndex ?? "");
                if (key !== ":" && seen.has(key)) continue;
                if (key !== ":") seen.add(key);
                events.push({
                  args: parsed.args,
                  transactionHash: log.transactionHash,
                  index: log.index ?? log.logIndex
                });
              }
            }
          }
          rpcAvailable = true;
        } catch (eventError) {
          console.warn("NAVAA reward-claim RPC history failed; checking indexed Polygon logs.", eventError);
        }

        // Always merge indexed lifetime logs: some RPCs return an incomplete
        // empty result for old logs without throwing an error.
        try {
          const rawLogs = await loadLifetimeContractLogs();
          const wallet = String(account).toLowerCase();
          for (const raw of rawLogs) {
            try {
              const parsed = staking.interface.parseLog({ topics: raw.topics, data: raw.data });
              if (!parsed || parsed.name !== "RewardClaimed") continue;
              const user = String(parsed.args.user ?? parsed.args[0] ?? "").toLowerCase();
              if (user !== wallet) continue;
              const txHash = String(raw.transaction_hash || raw.transactionHash || "");
              const logIndex = String(raw.index ?? raw.log_index ?? "");
              const key = txHash + ":" + logIndex;
              if (key !== ":" && seen.has(key)) continue;
              if (key !== ":") seen.add(key);
              events.push({
                args: {
                  user,
                  positionId: parsed.args.positionId ?? parsed.args[1],
                  gross: parsed.args.gross ?? parsed.args[2] ?? 0n,
                  net: parsed.args.net ?? parsed.args[4] ?? 0n
                },
                transactionHash: txHash,
                index: logIndex
              });
            } catch (parseError) {
              console.warn("Skipping an unreadable staking reward log:", parseError);
            }
          }
          // Verify the user's confirmed claim directly from its transaction receipt.
          // This supplements indexed history if the RPC log range omitted an older event.
          try {
            const knownClaimReceipt = await provider.getTransactionReceipt(
              "0x1f20b25b4e7561551db1b98eeb024fdb7a8cf8dcd9daed11cb99c29829b6c797"
            );
            if (knownClaimReceipt && knownClaimReceipt.status === 1) {
              for (const log of knownClaimReceipt.logs) {
                if (String(log.address).toLowerCase() !== STAKE_ADDRESS.toLowerCase()) continue;
                try {
                  const parsed = staking.interface.parseLog({ topics: log.topics, data: log.data });
                  if (!parsed || parsed.name !== "RewardClaimed") continue;
                  const user = String(parsed.args.user ?? parsed.args[0] ?? "").toLowerCase();
                  if (user !== String(account).toLowerCase()) continue;
                  const key = String(log.transactionHash || knownClaimReceipt.hash || "") + ":" +
                    String(log.index ?? log.logIndex ?? "");
                  if (key !== ":" && seen.has(key)) continue;
                  if (key !== ":") seen.add(key);
                  events.push({
                    args: {
                      user,
                      positionId: parsed.args.positionId ?? parsed.args[1],
                      gross: parsed.args.gross ?? parsed.args[2] ?? 0n,
                      net: parsed.args.net ?? parsed.args[4] ?? 0n
                    },
                    transactionHash: log.transactionHash || knownClaimReceipt.hash,
                    index: log.index ?? log.logIndex
                  });
                } catch (receiptParseError) {
                  console.warn("Skipping an unreadable claim receipt log:", receiptParseError);
                }
              }
            }
          } catch (receiptError) {
            console.warn("Direct confirmed claim receipt lookup failed:", receiptError);
          }
          return { events, available: true };
        } catch (fallbackError) {
          console.warn("NAVAA indexed reward history unavailable:", fallbackError);
          return { events, available: rpcAvailable };
        }
      })();
      const positionReadsPromise = Promise.all(Array.from({ length: positionCount }, (_, index) => {
        const positionId = BigInt(index);
        return Promise.allSettled([
          staking.getPosition(account, positionId),
          staking.previewReward(account, positionId)
        ]);
      }));
      const [claimedEventResult, positionReads] = await Promise.all([claimedEventsPromise, positionReadsPromise]);
      for (const event of claimedEventResult.events) {
        const id = String(event.args.positionId ?? event.args[1]);
        const gross = event.args.gross ?? event.args[2] ?? 0n;
        const net = event.args.net ?? event.args[4] ?? 0n;
        grossClaimedByPosition.set(id, (grossClaimedByPosition.get(id) || 0n) + gross);
        claimedByPosition.set(id, (claimedByPosition.get(id) || 0n) + net);
      }
      const now = currentTime();
      let principalTotal = 0n;
      let activeTotal = 0n;
      const assetHoldings = [];
      box.replaceChildren();
      for (let i = 0n; i < total; i++) {
        const [positionResult, rewardResult] = positionReads[Number(i)];
        if (positionResult.status !== "fulfilled" || rewardResult.status !== "fulfilled") {
          box.appendChild(emptyState("Position #" + (i + 1n) + " unavailable", "The contract read failed for this position. Refresh and try again."));
          continue;
        }
        const position = positionResult.value;
        const reward = rewardResult.value;
        const principal = position.principal ?? position[0];
        const started = BigInt(position.started ?? position[2]);
        const unlocksAt = BigInt(position.unlocksAt ?? position[3]);
        const withdrawn = position.principalWithdrawn ?? position[5];
        const claimed = claimedByPosition.get(String(i)) || 0n;
        const remaining = unlocksAt > now ? unlocksAt - now : 0n;
        if (!withdrawn) {
          principalTotal += principal;
          activeTotal++;

        }
        assetHoldings.push({
          number: (i + 1n).toString(),
          principal: formatAmount(principal),
          principalRaw: principal.toString(),
          cumulativeRaw: reward.toString(),
          claimedRaw: claimed.toString(),
          claimedHistoryAvailable: claimedEventResult.available,
          totalRewardRaw: (principal * DAILY_RATE * (LOCK_SECONDS / 86400n) / (10n ** 18n)).toString(),
          rewardRaw: reward.toString(),
          nextClaimAt: nextClaim === null || nextClaim === undefined ? null : nextClaim.toString(),
          startedAt: started.toString(),
          unlocksAt: unlocksAt.toString(),
          liveBaseTime: Math.floor(Date.now() / 1000).toString(),
          withdrawn: Boolean(withdrawn),
          status: withdrawn ? "Withdrawn" : remaining === 0n ? "Unlocked" : "Active",
          statusClass: withdrawn ? "is-complete" : remaining === 0n ? "is-unlocked" : "is-active"
        });

      }
            setText("allPositionsCount", activeTotal.toString());
      const totalStakedText = formatAmount(principalTotal);
      if (positionsEyeButton) positionsEyeButton.dataset.actualValue = totalStakedText;
      positionsTotalNavaa = Number(ethers.formatUnits(principalTotal, decimals));
      positionsTotalAvailable = true;
      updatePositionsTotal();
      renderPositionsAssetAccordion(assetHoldings, totalStakedText);
      updatePositionsHoldingUsdtValues();
    } catch (error) {
      console.error("NAVAA All Positions error:", error);
      box.replaceChildren(emptyState("Positions temporarily unavailable", showError(error)));
    }
  }
  /* =========================================
     POSITIONS + REWARD PREVIEW
  ========================================= */

  async function refreshDashboardStakingMetrics(count) {
    if (!account || !staking) return;

    if (count === 0n) {
      setText("dashboardTotalStaked", "0");
      setText("dashboardPendingRewards", "0");
      setText("dashboardActivePositions", "0");
      return;
    }

    let totalPrincipal = 0n;
    let totalPreview = 0n;
    let activePositions = 0n;

    try {
      for (let i = 0n; i < count; i++) {
        const [positionResult, rewardResult] = await Promise.allSettled([
          staking.getPosition(account, i),
          staking.previewReward(account, i)
        ]);

        if (positionResult.status !== "fulfilled" || rewardResult.status !== "fulfilled") {
          throw new Error("A staking position could not be read.");
        }

        const position = positionResult.value;
        const principal = position.principal ?? position[0];
        const withdrawn = position.principalWithdrawn ?? position[5] ?? false;

        if (!withdrawn) {
          totalPrincipal += principal;
          activePositions++;
        }
        totalPreview += rewardResult.value;
      }

      setText("dashboardTotalStaked", formatAmount(totalPrincipal));
      setText("dashboardPendingRewards", formatAmount(totalPreview));
      setText("dashboardActivePositions", activePositions.toString());
    } catch (error) {
      console.error("NAVAA dashboard staking metrics failed:", error);
      setText("dashboardTotalStaked", "Read error");
      setText("dashboardPendingRewards", "Read error");
      setText("dashboardActivePositions", "Read error");
    }
  }

  /* =========================================
     TOKEN APPROVAL
  ========================================= */

  async function approveStake() {
    if (busy) return;

    try {
      if (!account) throw new Error("Connect your wallet first.");
      if (pausedState) throw new Error("Staking is paused.");

      const input = $("earnStakeAmount");
      const amount = parseAmount(input?.value);

      if (amount < ethers.parseUnits("1000", decimals)) {
        throw new Error("Minimum stake is 1,000 NAVAA.");
      }

      if (amount > walletBalanceRaw) {
        throw new Error("Insufficient NAVAA wallet balance.");
      }

      if (amount > capacityRaw) {
        throw new Error("Amount exceeds your available stake capacity.");
      }

      if (!canGenerateReferralLink) {
        const incomingReferral = getReferralFromUrl();
        const lockedIncomingReferral =
          incomingReferral &&
          incomingReferral.toLowerCase() !== account.toLowerCase()
            ? incomingReferral
            : "";
        const referralValue = lockedIncomingReferral || $("earnReferrer")?.value?.trim();
        if (!referralValue || !ethers.isAddress(referralValue) ||
            ethers.getAddress(referralValue).toLowerCase() === account.toLowerCase()) {
          throw new Error("Enter a valid referral wallet address before approving NAVAA.");
        }
      }

      setBusy(true);
      setStatus("Please confirm NAVAA approval in your wallet...");

      const allowance = await token.allowance(account, STAKE_ADDRESS);

      if (allowance >= amount) {
        setStatus("Approval already available. You can stake now.");
        allowanceRaw = allowance;
        return;
      }

      const tx = await token.approve(STAKE_ADDRESS, amount);

      setStatus("Approval submitted. Waiting for confirmation...");

      const receipt = await tx.wait();
      if (!receipt || Number(receipt.status) !== 1) {
        throw new Error("Approval transaction was not confirmed successfully.");
      }

      allowanceRaw = await token.allowance(account, STAKE_ADDRESS);
      if (allowanceRaw < amount) {
        throw new Error("Approval transaction confirmed, but the required allowance is not available yet.");
      }

      setStatus("NAVAA approval successful. You can now stake.");
      showEarnSuccessModal("approve", amount, tx.hash);

    } catch (error) {
      setStatus(showError(error), true);

    } finally {
      setBusy(false);
      await refreshDashboard();
    }
  }

  /* =========================================
     STAKE NAVAA
  ========================================= */

  async function stakeTokens() {
    if (busy) return;

    try {
      if (!account) throw new Error("Connect your wallet first.");
      if (pausedState) throw new Error("Staking is currently paused.");

      const amount = parseAmount($("earnStakeAmount")?.value);

      if (amount < ethers.parseUnits("1000", decimals)) {
        throw new Error("Minimum stake is 1,000 NAVAA.");
      }

      const [
        balance,
        capacity,
        allowance,
        alreadyStaked,
        isPaused
      ] = await Promise.all([
        token.balanceOf(account),
        staking.maxStakeCapacity(account),
        token.allowance(account, STAKE_ADDRESS),
        staking.hasStaked(account),
        staking.paused()
      ]);

      if (isPaused) throw new Error("Staking is paused.");
      if (amount > balance) throw new Error("Insufficient NAVAA balance.");
      if (amount > capacity) throw new Error("Amount exceeds stake capacity.");
      if (allowance < amount) throw new Error("Approve NAVAA before staking.");

      let referrer = ethers.ZeroAddress;

      if (!alreadyStaked) {
        const incomingReferral = getReferralFromUrl();
        const lockedIncomingReferral =
          incomingReferral &&
          incomingReferral.toLowerCase() !== account.toLowerCase()
            ? incomingReferral
            : "";

        const value = lockedIncomingReferral || $("earnReferrer")?.value?.trim();

        if (!value) {
          throw new Error("A referral address is required for your first stake.");
        }

        if (!ethers.isAddress(value)) {
          throw new Error("Invalid referral wallet address.");
        }

        referrer = ethers.getAddress(value);

        if (referrer.toLowerCase() === account.toLowerCase()) {
          throw new Error("You cannot refer yourself.");
        }
      }

      setBusy(true);
      setStatus("Please confirm your staking transaction...");

      const tx = await staking.stake(amount, referrer);

      setStatus("Staking submitted. Waiting for blockchain confirmation...");

      const receipt = await tx.wait();
      if (!receipt || Number(receipt.status) !== 1) {
        throw new Error("Staking transaction was not confirmed successfully.");
      }

      const amountInput = $("earnStakeAmount");
      const referralInput = $("earnReferrer");

      if (amountInput) amountInput.value = "";
      if (referralInput) referralInput.value = "";

      setStatus("Staking successful! Your position has been created.");
      showEarnSuccessModal("stake", amount, tx.hash);

    } catch (error) {
      setStatus(showError(error), true);

    } finally {
           
       setBusy(false);
       await refreshDashboard();
       
       window.dispatchEvent(
          new Event("navaa:refresh-balance")
       );
       
       await loadHistory();
    }
  }

  /* =========================================
     CLAIM STAKING REWARD
  ========================================= */

  /* =========================================
     WITHDRAW PRINCIPAL
  ========================================= */

  async function withdrawPrincipal(positionId) {
    if (busy) return;

    try {
      if (!account) throw new Error("Connect your wallet first.");

      const position = await staking.getPosition(account, positionId);
      const unlocksAt = position.unlocksAt ?? position[3];
      const withdrawn = position.principalWithdrawn ?? position[5];

      if (withdrawn) throw new Error("Principal already withdrawn.");

      if (currentTime() < unlocksAt) {
        throw new Error("Your 1,825-day lock period is not complete.");
      }

      setBusy(true);
      setStatus("Please confirm principal withdrawal...");

      const tx = await staking.withdrawPrincipal(positionId);

      setStatus("Withdrawal submitted. Waiting for confirmation...");

      await tx.wait();

      setStatus(
        "Principal withdrawn successfully. Contract withdrawal fee is 0.5%."
      );

    } catch (error) {
      setStatus(showError(error), true);

    } finally {
      setBusy(false);
      await refreshDashboard();
      await loadHistory();
    }
  }

  async function claimStakingReward(positionId) {
    if (busy) return;
    try {
      if (!account || !staking) throw new Error("Connect your wallet first.");
      const [reward, nextClaim] = await Promise.all([
        staking.previewReward(account, positionId),
        staking.nextRewardClaimAt(account)
      ]);
      if (reward <= 0n) throw new Error("No staking reward is currently available for this position.");
      if (currentTime() < nextClaim) {
        throw new Error("The 30-day reward claim cooldown is not complete yet.");
      }
      setBusy(true);
      setStatus("Please confirm staking reward claim...");
      const tx = await staking.claimStakingReward(positionId);
      setStatus("Reward claim submitted. Waiting for blockchain confirmation...");
      await tx.wait();
      setStatus("Staking reward claimed successfully. Contract claim fee is 0.5%.");
    } catch (error) {
      setStatus(showError(error), true);
    } finally {
      setBusy(false);
      await refreshDashboard();
      await loadHistory();
    }
  }

  /* =========================================
     WITHDRAW REFERRAL REWARDS
  ========================================= */

  async function withdrawReferral() {
    if (busy) return;

    try {
      if (!account) throw new Error("Connect your wallet first.");

      const amount = await staking.referralBalance(account);

      if (amount === 0n) {
        throw new Error("No referral rewards available.");
      }

      setBusy(true);
      setReferralStatus("Please confirm referral withdrawal...");

      const tx = await staking.withdrawReferralReward(amount);

      setReferralStatus("Withdrawal submitted. Waiting for confirmation...");

      await tx.wait();

      setReferralStatus(
        "Referral rewards withdrawn. Contract withdrawal fee is 0.5%."
      );

    } catch (error) {
      setReferralStatus(showError(error), true);

    } finally {
      setBusy(false);
      await refreshDashboard();
      await loadHistory();
    }
  }

  /* =========================================
     COPY REFERRAL ADDRESS
  ========================================= */



   async function copyReferralAddress() {
  if (!account) {
    setReferralStatus("Connect your wallet first.", true);
    return;
  }

  try {
    const field = $("earnReferralLink");
    const referralLink = getReferralLink();

    if (!referralLink) {
      throw new Error("Referral link could not be generated.");
    }

    if (field) {
      field.value = referralLink;
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(referralLink);

    } else if (field) {
      field.focus();
      field.select();

      if (!document.execCommand("copy")) {
        throw new Error("Copy unavailable.");
      }
    }

    setReferralStatus("Your referral link has been copied.");

  } catch (error) {
    setReferralStatus(
      "Copy failed. Please copy your referral link manually.",
      true
    );
  }
}

   

  /* =========================================
     RECENT TRANSACTION HISTORY
  ========================================= */

  let historyEventsCache = [];
  let historyPartialLoad = false;

  function renderHistoryFilter(filter) {
    const box = $("earnHistoryList");
    if (!box) return;

    const allowed = filter === "all"
      ? historyEventsCache
      : historyEventsCache.filter(item =>
          item.category === filter ||
          (filter === "referral" && item.category === "referral-withdrawal")
        );

    document.querySelectorAll("[data-history-filter]").forEach(button => {
      const selected = button.dataset.historyFilter === filter;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-selected", selected ? "true" : "false");
    });

    box.replaceChildren();

    if (!allowed.length) {
      box.appendChild(emptyState(
        "No " + (filter === "all" ? "transactions" : filter + " activity") + " yet",
        "When a matching transaction is confirmed on Polygon, it will appear here."
      ));
      if (historyPartialLoad) {
        box.appendChild(createElement("p", "history-load-note", "Some event types could not be loaded. Refresh the page or try again later."));
      }
      return;
    }

    for (const item of allowed) {
      const event = item.event;
      const row = createElement("article", "history-transaction");
      const main = createElement("div", "history-transaction-main");
      const title = createElement("strong", "history-transaction-title", item.label);
      const detailParts = [];
      if (item.positionId !== null && item.positionId !== undefined) {
        detailParts.push("Position #" + item.positionId);
      }
      if (item.date) detailParts.push(item.date);
      detailParts.push("Block " + event.blockNumber, shorten(event.transactionHash));
      const meta = createElement("div", "history-transaction-meta", detailParts.join(" · "));
      main.append(title, meta);

      const side = createElement("div", "history-transaction-side");
      side.append(
        createElement("strong", "history-transaction-amount", item.amount),
        createElement("span", "history-transaction-status", "Confirmed")
      );
      row.append(main, side);

      const link = createElement("a", "history-transaction-link", "View on PolygonScan");
      link.href = "https://polygonscan.com/tx/" + event.transactionHash;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      row.appendChild(link);
      box.appendChild(row);
    }

    const note = createElement(
      "p",
      "history-load-note",
      "Showing all matching transactions from your wallet’s complete lifetime history." +
        (historyPartialLoad ? " Some event types may be missing because an RPC request failed." : "")
    );
    box.appendChild(note);
  }

  async function loadLifetimeContractLogs() {
    const logs = [];
    let nextParams = null;
    let page = 0;

    do {
      const url = new URL(HISTORY_LOGS_ENDPOINT);
      if (nextParams) {
        Object.entries(nextParams).forEach(([key, value]) => {
          if (value !== null && value !== undefined) url.searchParams.set(key, String(value));
        });
      }

      let response;
      let lastError;
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          response = await fetch(url.toString(), {
            method: "GET",
            headers: { "accept": "application/json" },
            cache: "no-store"
          });
          if (response.ok) break;
          if (response.status === 429 || response.status >= 500) {
            await new Promise(resolve => setTimeout(resolve, 700 * (attempt + 1)));
            continue;
          }
          throw new Error("History data service returned HTTP " + response.status);
        } catch (error) {
          lastError = error;
          if (attempt < 3) await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
        }
      }

      if (!response || !response.ok) {
        throw lastError || new Error("Could not retrieve lifetime Polygon history.");
      }

      const payload = await response.json();
      if (!Array.isArray(payload.items)) {
        throw new Error("History data service returned an unexpected response.");
      }

      logs.push(...payload.items);
      page++;
      nextParams = payload.next_page_params || null;

      const box = $("earnHistoryList");
      if (box && nextParams) {
        box.replaceChildren(createElement(
          "div",
          "account-loading",
          "Loading lifetime transaction history… " + logs.length.toLocaleString("en-US") + " records checked"
        ));
      }
    } while (nextParams);

    return logs;
  }

  async function loadHistory() {
    const box = $("earnHistoryList");
    if (!box || !account || !staking || !provider) {
      if (box) box.replaceChildren(emptyState(
        "Connect your wallet",
        "Connect a Polygon wallet to view your transaction history."
      ));
      return;
    }

    box.replaceChildren(createElement("div", "account-loading", "Loading lifetime transaction history…"));

    try {
      const rawLogs = await loadLifetimeContractLogs();
      const wallet = account.toLowerCase();
      const events = [];
      const seen = new Set();

      for (const raw of rawLogs) {
        try {
          const parsed = staking.interface.parseLog({
            topics: raw.topics,
            data: raw.data
          });
          if (!parsed) continue;

          const args = parsed.args;
          const eventName = parsed.name;
          const user = String(args.user || "").toLowerCase();
          const referrer = eventName === "Staked"
            ? String(args.referrer || "").toLowerCase()
            : "";

          let category = "";
          let label = "";
          let amountRaw = 0n;

          if (eventName === "Staked" && user === wallet) {
            category = "staking";
            label = "NAVAA Staked";
            amountRaw = BigInt(args.amount);
          } else if (eventName === "Staked" && referrer === wallet) {
            category = "referral";
            label = "Referral Reward Generated";
            amountRaw = BigInt(args.referralReward);
            if (amountRaw <= 0n) continue;
          } else if (eventName === "RewardClaimed" && user === wallet) {
            category = "claimed";
            label = "Position #" + String(args.positionId) + " Reward Claimed";
            amountRaw = BigInt(args.net);
          } else if (eventName === "PrincipalWithdrawn" && user === wallet) {
            category = "redeem";
            label = "Position #" + String(args.positionId) + " Redeemed";
            amountRaw = BigInt(args.net);
          } else if (eventName === "ReferralWithdrawn" && user === wallet) {
            category = "referral-withdrawal";
            label = "Referral Reward Withdrawn";
            amountRaw = BigInt(args.net);
          } else {
            continue;
          }

          const txHash = raw.transaction_hash || raw.transactionHash;
          const logIndex = Number(raw.index ?? raw.log_index ?? 0);
          const uniqueKey = String(txHash).toLowerCase() + ":" + logIndex;
          if (seen.has(uniqueKey)) continue;
          seen.add(uniqueKey);

          const event = {
            args,
            fragment: parsed.fragment,
            blockNumber: Number(raw.block_number ?? raw.blockNumber),
            transactionHash: txHash,
            index: logIndex
          };

          const rawTimestamp = raw.timestamp ?? raw.timeStamp ?? raw.block_timestamp ?? null;
          let eventDate = "";
          if (rawTimestamp !== null && rawTimestamp !== undefined) {
            const parsedDate = /^\d+$/.test(String(rawTimestamp))
              ? new Date(Number(rawTimestamp) * 1000)
              : new Date(rawTimestamp);
            if (!Number.isNaN(parsedDate.getTime())) {
              eventDate = parsedDate.toLocaleString("en-IN", {
                day: "2-digit", month: "short", year: "numeric",
                hour: "2-digit", minute: "2-digit", hour12: true
              });
            }
          }

          events.push({
            event,
            category,
            label,
            positionId: eventName === "RewardClaimed" || eventName === "PrincipalWithdrawn"
              ? String(args.positionId)
              : null,
            date: eventDate,
            amount: formatAmount(amountRaw) + " NAVAA"
          });
        } catch (parseError) {
          console.warn("Skipping an unreadable NAVAA contract log:", parseError);
        }
      }

      // Match the Position page's reliable on-chain RewardClaimed scan.
      // The indexed Blockscout endpoint can omit older claim events, so query
      // Polygon RPC directly and merge any missing claims into History.
      try {
        const latestBlock = await provider.getBlockNumber();
        const claimTopic = staking.interface.getEvent("RewardClaimed").topicHash;
        const walletTopic = ethers.zeroPadValue(ethers.getAddress(account), 32);
        const ranges = [];
        for (let fromBlock = 0; fromBlock <= latestBlock; fromBlock += HISTORY_REWARD_SCAN_WINDOW) {
          ranges.push([fromBlock, Math.min(latestBlock, fromBlock + HISTORY_REWARD_SCAN_WINDOW - 1)]);
        }
        for (let i = 0; i < ranges.length; i += 4) {
          const batch = await Promise.all(ranges.slice(i, i + 4).map(([fromBlock, toBlock]) =>
            provider.getLogs({
              address: STAKE_ADDRESS,
              topics: [claimTopic, walletTopic],
              fromBlock,
              toBlock
            })
          ));
          for (const chunk of batch) {
            for (const log of chunk) {
              try {
                const parsed = staking.interface.parseLog({ topics: log.topics, data: log.data });
                if (!parsed || parsed.name !== "RewardClaimed") continue;
                const user = String(parsed.args.user ?? parsed.args[0] ?? "").toLowerCase();
                if (user !== wallet) continue;
                const txHash = String(log.transactionHash || "");
                const logIndex = Number(log.index ?? log.logIndex ?? 0);
                const uniqueKey = txHash.toLowerCase() + ":" + logIndex;
                if (seen.has(uniqueKey)) continue;
                seen.add(uniqueKey);
                const amountRaw = BigInt(parsed.args.net ?? parsed.args[4] ?? 0n);
                events.push({
                  event: {
                    args: parsed.args,
                    fragment: parsed.fragment,
                    blockNumber: Number(log.blockNumber),
                    transactionHash: txHash,
                    index: logIndex
                  },
                  category: "claimed",
                  label: "Position #" + String(parsed.args.positionId ?? parsed.args[1]) + " Reward Claimed",
                  positionId: String(parsed.args.positionId ?? parsed.args[1]),
                  date: "",
                  amount: formatAmount(amountRaw) + " NAVAA"
                });
              } catch (claimParseError) {
                console.warn("Skipping an unreadable on-chain claim log:", claimParseError);
              }
            }
          }
        }
      } catch (claimScanError) {
        console.warn("Direct on-chain claim scan unavailable; retaining indexed history results:", claimScanError);
      }

      events.sort((a, b) => {
        if (a.event.blockNumber !== b.event.blockNumber) {
          return b.event.blockNumber - a.event.blockNumber;
        }
        return b.event.index - a.event.index;
      });

      // Blockscout log timestamps are used when present; fetch missing block
      // timestamps once per block so every entry still shows its confirmed date.
      const blocksNeedingDate = [...new Set(events
        .filter(item => !item.date)
        .map(item => item.event.blockNumber))];
      const blockDates = new Map();
      await Promise.all(blocksNeedingDate.map(async blockNumber => {
        try {
          const block = await provider.getBlock(blockNumber);
          if (block?.timestamp) {
            blockDates.set(blockNumber, new Date(Number(block.timestamp) * 1000)
              .toLocaleString("en-IN", {
                day: "2-digit", month: "short", year: "numeric",
                hour: "2-digit", minute: "2-digit", hour12: true
              }));
          }
        } catch (dateError) {
          console.warn("Could not load transaction block date:", blockNumber, dateError);
        }
      }));
      for (const item of events) {
        if (!item.date) item.date = blockDates.get(item.event.blockNumber) || "Date unavailable";
      }

      historyPartialLoad = false;
      historyEventsCache = events;
      const selected = document.querySelector("[data-history-filter].is-active")?.dataset.historyFilter || "all";
      renderHistoryFilter(selected);
    } catch (error) {
      console.error("NAVAA lifetime transaction history unavailable:", error);
      historyPartialLoad = true;
      historyEventsCache = [];
      box.replaceChildren(emptyState(
        "History temporarily unavailable",
        "The lifetime Polygon history service could not be reached. Please refresh and try again."
      ));
    }
  }

  function updateEstimatedDailyReward() {
    const input = $("earnStakeAmount");
    const output = $("earnDailyRewardValue");
    if (!input || !output) return;

    const raw = String(input.value || "").trim();
    const amount = raw !== "" && /^\d+(\.\d+)?$/.test(raw) ? Number(raw) : 0;
    const reward = Number.isFinite(amount) && amount > 0 ? amount * 0.0007 : 0;
    output.textContent = reward.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6
    });
  }

  /* =========================================
     BUTTON EVENTS
  ========================================= */

  function bindEvents() {
    document.querySelectorAll("[data-history-filter]").forEach(button => {
      button.addEventListener("click", () => {
        renderHistoryFilter(button.dataset.historyFilter || "all");
      });
    });

    const input = $("earnStakeAmount");

    /* Keep the existing Earn actions reachable above the mobile keyboard. */
    if (input) {
      let earnKeyboardBlurTimer = null;
      const viewport = window.visualViewport;

      const syncEarnKeyboardActions = () => {
        if (!document.body) return;
        const amountFocused = document.activeElement === input;
        const viewportGap = viewport
          ? Math.max(0, window.innerHeight - (viewport.height + viewport.offsetTop))
          : 0;
        const keyboardVisible = amountFocused && viewportGap > 100;

        document.body.classList.toggle("earn-keyboard-open", keyboardVisible);
        document.documentElement.style.setProperty(
          "--earn-keyboard-inset",
          keyboardVisible ? viewportGap + "px" : "0px"
        );
      };

      input.addEventListener("focus", () => {
        if (earnKeyboardBlurTimer) clearTimeout(earnKeyboardBlurTimer);
        syncEarnKeyboardActions();
      });

      input.addEventListener("blur", () => {
        earnKeyboardBlurTimer = setTimeout(syncEarnKeyboardActions, 250);
      });

      if (viewport) {
        viewport.addEventListener("resize", syncEarnKeyboardActions);
        viewport.addEventListener("scroll", syncEarnKeyboardActions);
      }
      window.addEventListener("resize", syncEarnKeyboardActions);
    }

    if (input) {
      input.addEventListener("input", () => {
        updateEstimatedDailyReward();
        updateStakeButtons();
      });
      updateEstimatedDailyReward();
    }

    const referralInput = $("earnReferrer");
    if (referralInput) {
      referralInput.addEventListener("input", updateReferralAddressStatus);
      updateReferralAddressStatus();
    }

    const rulesToggle = $("earnRulesToggle");
    const rulesPanel = $("earnRulesPanel");
    if (rulesToggle && rulesPanel) {
      rulesToggle.addEventListener("click", () => {
        const expanded = rulesToggle.getAttribute("aria-expanded") === "true";
        rulesToggle.setAttribute("aria-expanded", String(!expanded));
        rulesPanel.hidden = expanded;
      });
    }

    if ($("earnApproveBtn")) {
      $("earnApproveBtn").addEventListener("click", approveStake);
    }

    if ($("earnStakeBtn")) {
      $("earnStakeBtn").addEventListener("click", stakeTokens);
    }

    if ($("earnWithdrawReferralBtn")) {
      $("earnWithdrawReferralBtn").addEventListener("click", withdrawReferral);
    }

    if ($("earnCopyReferralBtn")) {
      $("earnCopyReferralBtn").addEventListener("click", copyReferralAddress);
    }

    const topupSheet = $("earnTopupSheet");
    const topupClose = $("earnTopupClose");
    const topupExchange = $("earnTopupExchange");

    if (topupClose) {
      topupClose.addEventListener("click", () => {
        topupSheet?.classList.remove("show");
      });
    }

    if (topupSheet) {
      topupSheet.addEventListener("click", event => {
        if (event.target === topupSheet) topupSheet.classList.remove("show");
      });
    }

    if (topupExchange) {
      topupExchange.addEventListener("click", () => {
        topupSheet?.classList.remove("show");
        document.querySelector('[data-page-target="exchange"]')?.click();
      });
    }

    setupMaxButton();
  }

  /* =========================================
     WALLET EVENTS
  ========================================= */

  
function bindWalletEvents() {
  // Sync Earn module with the main website Connect Wallet button
  const connectButton = $("connectBtn");

  if (connectButton) {
    connectButton.addEventListener("click", async () => {
      setStatus("Connecting Earn to your wallet...");

      try {
        let connected = false;

        // Wait for the main wallet connection to finish
        for (let i = 0; i < 30; i++) {
          await new Promise(resolve => setTimeout(resolve, 500));

          const accounts = await window.ethereum.request({
            method: "eth_accounts"
          });

          if (accounts && accounts.length > 0) {
            connected = await connectEarnWallet();
            if (connected) break;
          }
        }

        if (connected) {
          await refreshDashboard();
          await loadHistory();
        } else {
          setStatus(
            "Earn could not detect the connected wallet. Please reconnect.",
            true
          );
        }
      } catch (error) {
        setStatus(showError(error), true);
      }
    });
  }

  if (!window.ethereum?.on) return;

  window.ethereum.on("accountsChanged", async () => {
    try {
      const connected = await connectEarnWallet();

      if (connected) {
        await refreshDashboard();
        await loadHistory();
      } else {
        account = null;
        signer = null;
        token = null;
        staking = null;
        resetDashboard();

        setStatus("Connect your wallet to start staking.");
      }
    } catch (error) {
      resetDashboard();
      setStatus(showError(error), true);
    }
  });

  window.ethereum.on("chainChanged", () => {
    window.location.reload();
  });
}


  /* =========================================
     INITIALIZATION
  ========================================= */

  async function init() {
    bindEvents();
    bindWalletEvents();
    window.addEventListener("navaa:pagechange", event => {
      const page = event.detail?.page;
      if (page === "positions" && account && staking) refreshDashboard();
      if (page === "history" && account && staking) loadHistory();
    });
    resetDashboard();

    try {
      const connected = await connectEarnWallet();

      if (connected) {
        await refreshDashboard();
        await loadHistory();
      } else {

        setStatus("Connect your wallet to start staking.");
      }

    } catch (error) {
      setStatus(showError(error), true);
    }

    if (refreshTimer) clearInterval(refreshTimer);

    refreshTimer = setInterval(async () => {
      if (
        account &&
        !busy &&
        (
          $("pageEarn")?.classList.contains("active") ||
          $("pageDashboard")?.classList.contains("active")
        )
      ) {
        try {
          await refreshDashboard();
        } catch (error) {
          console.warn("Earn auto-refresh:", error);
        }
      }
    }, 30000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

})();


/* 05. REFER & EARN CONTRACT LOGIC — moved verbatim from refer.js */

/* NAVAA REFER & EARN — isolated on-chain dashboard */
(() => {
  "use strict";
  if (window.NAVAA_REFER_INITIALIZED) return;
  window.NAVAA_REFER_INITIALIZED = true;

  const STAKE_ADDRESS = "0xE46E8b1AC4CDFAE9CF9d1D9B0BD6D1705CB5B8C9";
  const CHAIN_ID = 137n;
  const RECENT_FALLBACK_BLOCKS = 500000;
  const LOG_CHUNK = 10000;
  const RPC_URLS = [
    "https://polygon.drpc.org",
    "https://polygon-bor-rpc.publicnode.com"
  ];
  const ABI = [
    "function referralBalance(address user) view returns (uint256)",
    "function hasStaked(address user) view returns (bool)",
    "function withdrawReferralReward(uint256 amount)",
    "event Staked(address indexed user,uint256 indexed positionId,uint256 amount,address indexed referrer,uint256 referralReward)",
    "event ReferralWithdrawn(address indexed user,uint256 gross,uint256 fee,uint256 net)"
  ];
  const iface = new ethers.Interface(ABI);
  const STAKED_TOPIC = iface.getEvent("Staked").topicHash;
  const WITHDRAW_TOPIC = iface.getEvent("ReferralWithdrawn").topicHash;
  const $ = id => document.getElementById(id);

  let walletProvider=null, signer=null, readContract=null, writeContract=null, account=null;
  let eventProviders=[], eventProvider=null, deploymentBlock=null, historyStart=null, deploymentBlockKnown=false;
  let cacheLoadedFor=null;
  let lastScannedBlock=null, cachedStakes=[], cachedWithdrawals=[];
  let busy=false, refreshRunning=false, refreshTimer=null, lastRefreshAt=0;
  let canRefer=false;

  function cacheKey(){return 'navaa_ref_history_v6_'+String(account||'').toLowerCase();}
  function persistHistoryCache(){
    if(!account||lastScannedBlock===null)return;
    try{
      const pack=items=>items.map(x=>({name:x.parsed.name,args:Object.fromEntries(Object.entries(x.parsed.args).filter(([k])=>!/^\\d+$/.test(k)).map(([k,v])=>[k,typeof v==='bigint'?v.toString():v])),blockNumber:x.blockNumber,transactionHash:x.transactionHash,logIndex:x.logIndex}));
      const payload={lastScannedBlock,deploymentBlock,historyStart,deploymentBlockKnown,stakes:pack(cachedStakes),withdrawals:pack(cachedWithdrawals)};
      localStorage.setItem(cacheKey(),JSON.stringify(payload));
    }catch(error){console.warn('Could not save NAVAA referral cache:',error);}
  }
  function restoreHistoryCache(){
    if(!account||cacheLoadedFor===account)return;
    cacheLoadedFor=account;
    try{
      const raw=localStorage.getItem(cacheKey());if(!raw)return;
      const data=JSON.parse(raw);
      const restore=items=>(Array.isArray(items)?items:[]).map(x=>({parsed:{name:x.name,args:x.args||{}},blockNumber:Number(x.blockNumber),transactionHash:x.transactionHash,logIndex:Number(x.logIndex||0)}));
      if(Number.isFinite(Number(data.lastScannedBlock))){
        cachedStakes=restore(data.stakes);cachedWithdrawals=restore(data.withdrawals);
        if(data.deploymentBlockKnown){
          lastScannedBlock=Number(data.lastScannedBlock);
          deploymentBlock=data.deploymentBlock==null?null:Number(data.deploymentBlock);
          historyStart=data.historyStart==null?null:Number(data.historyStart);
          deploymentBlockKnown=true;
        }else{
          // An earlier bounded-window cache is incomplete. Keep its verified events,
          // but restart the scan from genesis and merge logs without double-counting.
          lastScannedBlock=null;deploymentBlock=null;historyStart=null;deploymentBlockKnown=false;
        }
        renderDashboardEvents(cachedStakes,cachedWithdrawals);
        setText('referScanNote',deploymentBlockKnown
          ?'Showing saved complete referral history while checking for new Polygon activity…'
          :'Rechecking complete Polygon history; older referral activity may still be loading…');
      }
    }catch(error){console.warn('Could not restore NAVAA referral cache:',error);}
  }
  let referralShareFileCache=null;
  function renderDashboardEvents(stakes,withdrawals){
    // Count only completed referral stakes that actually generated a reward.
    const successfulReferrals=stakes.filter(x=>BigInt(x.parsed.args.referralReward||0)>0n);
    const lifetime=successfulReferrals.reduce((sum,x)=>sum+BigInt(x.parsed.args.referralReward||0),0n);
    const withdrawn=withdrawals.reduce((sum,x)=>sum+BigInt(x.parsed.args.net||0),0n);
    const unique=new Set(successfulReferrals.map(x=>String(x.parsed.args.user).toLowerCase()));
    setText('referLifetimeEarned',format(lifetime)+' NAVAA');
    setText('referTotalCount',String(unique.size));
    setText('referWithdrawn',format(withdrawn)+' NAVAA');
    renderReferrals(successfulReferrals);renderHistory(successfulReferrals,withdrawals);
    prepareReferralShareFile();
  }

  const setText=(id,value)=>{const el=$(id);if(el)el.textContent=value;};
  const short=value=>value?value.slice(0,6)+"..."+value.slice(-4):"—";
  const format=value=>{
    try{return Number(ethers.formatUnits(value,18)).toLocaleString("en-US",{maximumFractionDigits:4});}
    catch{return "—";}
  };
  const txUrl=hash=>"https://polygonscan.com/tx/"+hash;
  const make=(tag,cls,value)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(value!==undefined)el.textContent=value;
    return el;
  };
  function status(message,error=false){
    const el=$("referStatus");
    if(el){el.textContent=message;el.style.color=error?"#f6465d":"";}
  }
  function linkValue(){
    return account&&canRefer?location.origin+location.pathname+"?ref="+encodeURIComponent(account):"";
  }
  function updateLink(){
    const input=$("referLinkInput"),copy=$("referCopyBtn"),share=$("referShareBtn");
    const url=linkValue();
    if(input)input.value=url;
    if(copy)copy.disabled=!url;
    if(share)share.disabled=!url;
    document.querySelectorAll("[data-refer-social]").forEach(button=>{button.disabled=!url;});
    setText("referLinkStatus",!account
      ?"Connect your Polygon wallet to generate a link."
      :canRefer
        ?"Your personal referral link is ready."
        :"Complete your first NAVAA stake to unlock your referral link.");
  }
  function emptyTable(message){
    const body=$("referListBody");if(!body)return;
    body.replaceChildren();
    const row=make("tr"),cell=make("td","refer-empty",message);
    cell.colSpan=5;row.appendChild(cell);body.appendChild(row);
  }
  function reset(){
    canRefer=false;
    ["referLifetimeEarned","referTotalCount","referAvailable","referWithdrawn","referClaimable"].forEach(id=>setText(id,"—"));
    emptyTable("Connect your wallet to load referral activity.");
    const history=$("referHistoryList");
    if(history)history.replaceChildren(make("div","refer-empty","Connect your wallet to load referral history."));
    const btn=$("referWithdrawBtn"),input=$("referWithdrawAmount"),max=$("referMaxBtn");
    if(btn)btn.disabled=true;if(input)input.disabled=true;if(max)max.disabled=true;
    updateLink();status("Connect your wallet to view your referral dashboard.");
  }

  async function connectWallet(){
    if(!window.ethereum)throw new Error("Open NAVAA in MetaMask, Trust Wallet or SafePal.");
    walletProvider=new ethers.BrowserProvider(window.ethereum,"any");
    const accounts=await window.ethereum.request({method:"eth_accounts"});
    if(!accounts||!accounts.length){
      account=null;signer=null;readContract=null;writeContract=null;return false;
    }
    const network=await walletProvider.getNetwork();
    if(network.chainId!==CHAIN_ID)throw new Error("Please switch your wallet to Polygon Mainnet.");
    account=ethers.getAddress(accounts[0]);
    restoreHistoryCache();
    signer=await walletProvider.getSigner();
    readContract=new ethers.Contract(STAKE_ADDRESS,ABI,walletProvider);
    writeContract=new ethers.Contract(STAKE_ADDRESS,ABI,signer);
    await setupEventProviders();
    return true;
  }

  async function setupEventProviders(){
    if(eventProviders.length)return;
    const candidates=await Promise.all(RPC_URLS.map(async url=>{
      try{
        const p=new ethers.JsonRpcProvider(url,{name:"polygon",chainId:137});
        const network=await p.getNetwork();
        if(network.chainId===CHAIN_ID){await p.getBlockNumber();return p;}
      }catch(error){console.warn("NAVAA referral RPC unavailable:",url,error);}
      return null;
    }));
    eventProviders.push(...candidates.filter(Boolean));
    if(walletProvider)eventProviders.push(walletProvider);
    if(!eventProviders.length)throw new Error("No Polygon RPC is available for referral history.");
    eventProvider=eventProviders[0];
  }

  async function findDeploymentBlock(){
    if(deploymentBlock!==null)return deploymentBlock;
    let lastError=null;
    for(const p of eventProviders){
      try{
        const latest=await p.getBlockNumber();
        const latestCode=await p.getCode(STAKE_ADDRESS,latest);
        if(!latestCode||latestCode==="0x")throw new Error("Staking contract code was not found.");
        let low=0,high=latest;
        while(low<high){
          const mid=Math.floor((low+high)/2);
          const code=await p.getCode(STAKE_ADDRESS,mid);
          if(code&&code!=="0x")high=mid;else low=mid+1;
        }
        deploymentBlock=low;historyStart=low;deploymentBlockKnown=true;eventProvider=p;
        return deploymentBlock;
      }catch(error){lastError=error;console.warn("Deployment-block lookup failed on a Polygon RPC; trying another.",error);}
    }
    // If archive eth_getCode is unavailable, do not silently omit older referrals.
    // Start at Polygon genesis; eth_getLogs ranges are split adaptively in scanRange().
    deploymentBlock=0;
    historyStart=0;
    deploymentBlockKnown=false;
    console.warn("Deployment block lookup unavailable; scanning Polygon history from genesis.",lastError);
    return deploymentBlock;
  }

  async function queryLogs(filter){
    let lastError;
    for(const p of eventProviders){
      try{return await p.getLogs(filter);}
      catch(error){lastError=error;console.warn("Referral event RPC failed; trying fallback.",error);}
    }
    throw lastError||new Error("Polygon event query failed.");
  }

  async function scanRange(from,to){
    const accountTopic=ethers.zeroPadValue(account,32).toLowerCase();
    try{
      const [stakeLogs,withdrawLogs]=await Promise.all([
        // In the Staked event ABI, referrer is the third indexed argument:
        // topic[0]=signature, topic[1]=user, topic[2]=positionId, topic[3]=referrer.
        // Filter at the RPC so only this connected wallet's referral events are fetched.
        queryLogs({address:STAKE_ADDRESS,fromBlock:from,toBlock:to,topics:[STAKED_TOPIC,null,null,accountTopic]}),
        queryLogs({address:STAKE_ADDRESS,fromBlock:from,toBlock:to,topics:[WITHDRAW_TOPIC,accountTopic]})
      ]);
      const stakes=stakeLogs.map(log=>({parsed:iface.parseLog(log),blockNumber:log.blockNumber,transactionHash:log.transactionHash,logIndex:log.index??log.logIndex}));
      const withdrawals=withdrawLogs.map(log=>({parsed:iface.parseLog(log),blockNumber:log.blockNumber,transactionHash:log.transactionHash,logIndex:log.index??log.logIndex}));
      return {stakes,withdrawals};
    }catch(error){
      if(from>=to)throw error;
      // RPC providers often cap eth_getLogs range or response size. Split and retry
      // instead of abandoning the entire referral history scan.
      const mid=Math.floor((from+to)/2);
      const left=await scanRange(from,mid),right=await scanRange(mid+1,to);
      return {stakes:left.stakes.concat(right.stakes),withdrawals:left.withdrawals.concat(right.withdrawals)};
    }
  }

  async function getLatestEventBlock(){
    let lastError=null;
    for(const p of eventProviders){
      try{const block=await p.getBlockNumber();eventProvider=p;return block;}
      catch(error){lastError=error;console.warn("Polygon latest-block RPC failed; trying fallback.",error);}
    }
    throw lastError||new Error("No Polygon RPC could provide the latest block.");
  }

  async function loadReferralHistoryFromExplorer(){
    const stakes=[],withdrawals=[];
    let nextParams=null;
    let page=0;
    do{
      const url=new URL("https://polygon.blockscout.com/api/v2/addresses/"+STAKE_ADDRESS+"/logs");
      if(nextParams){
        Object.entries(nextParams).forEach(([key,value])=>{
          if(value!==null&&value!==undefined)url.searchParams.set(key,String(value));
        });
      }
      let response=null,lastError=null;
      for(let attempt=0;attempt<4;attempt++){
        try{
          response=await fetch(url.toString(),{method:"GET",headers:{"accept":"application/json"},cache:"no-store"});
          if(response.ok)break;
          if(response.status===429||response.status>=500){
            await new Promise(resolve=>setTimeout(resolve,700*(attempt+1)));
            continue;
          }
          throw new Error("Polygon history service returned HTTP "+response.status);
        }catch(error){
          lastError=error;
          if(attempt<3)await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
        }
      }
      if(!response||!response.ok)throw lastError||new Error("Could not retrieve Polygon referral history.");
      const payload=await response.json();
      if(!Array.isArray(payload.items))throw new Error("Polygon history service returned an unexpected response.");
      for(const raw of payload.items){
        try{
          const parsed=iface.parseLog({topics:raw.topics,data:raw.data});
          if(!parsed)continue;
          const args=parsed.args;
          const blockNumber=Number(raw.block_number);
          const transactionHash=String(raw.transaction_hash||"");
          const logIndex=Number(raw.index??raw.log_index??0);
          if(!Number.isFinite(blockNumber)||!transactionHash)continue;
          if(parsed.name==="Staked"&&String(args.referrer).toLowerCase()===account.toLowerCase()&&BigInt(args.referralReward||0)>0n){
            stakes.push({parsed,blockNumber,transactionHash,logIndex});
          }else if(parsed.name==="ReferralWithdrawn"&&String(args.user).toLowerCase()===account.toLowerCase()){
            withdrawals.push({parsed,blockNumber,transactionHash,logIndex});
          }
        }catch(error){console.warn("Skipping an unreadable Polygon referral log:",error);}
      }
      page++;
      nextParams=payload.next_page_params||null;
      setText("referScanNote","Loading complete referral history… "+page+" pages checked.");
    }while(nextParams);
    return {stakes,withdrawals};
  }

  async function loadAllReferralEvents(){
    const latest=await getLatestEventBlock();
    if(lastScannedBlock===null){
      // Load the contract's indexed logs from Polygon Blockscout on first visit.
      // This avoids attempting thousands of eth_getLogs ranges from block zero
      // when an RPC provider cannot answer historical eth_getCode requests.
      const history=await loadReferralHistoryFromExplorer();
      cachedStakes=history.stakes;
      cachedWithdrawals=history.withdrawals;
      cachedStakes.sort((a,b)=>a.blockNumber-b.blockNumber||(a.logIndex||0)-(b.logIndex||0));
      cachedWithdrawals.sort((a,b)=>a.blockNumber-b.blockNumber||(a.logIndex||0)-(b.logIndex||0));
      historyStart=0;
      deploymentBlock=0;
      deploymentBlockKnown=true;
      lastScannedBlock=latest;
      persistHistoryCache();
      return {latest,from:0,stakes:cachedStakes,withdrawals:cachedWithdrawals,fullHistory:true};
    }
    const from=Math.max(0,lastScannedBlock+1);
    if(from>latest)return {latest,from:historyStart??0,stakes:cachedStakes,withdrawals:cachedWithdrawals,fullHistory:deploymentBlockKnown};
    const ranges=[];
    for(let start=from;start<=latest;start+=LOG_CHUNK)ranges.push([start,Math.min(start+LOG_CHUNK-1,latest)]);
    let cursor=0;
    const newStakes=[],newWithdrawals=[];
    const workers=Array.from({length:3},async()=>{
      while(cursor<ranges.length){
        const index=cursor++,[start,end]=ranges[index];
        const events=await scanRange(start,end);
        newStakes.push(...events.stakes);newWithdrawals.push(...events.withdrawals);
        renderDashboardEvents(cachedStakes.concat(newStakes),cachedWithdrawals.concat(newWithdrawals));
        setText("referScanNote","Checking recent referral activity… block "+end.toLocaleString()+".");
      }
    });
    await Promise.all(workers);
    const mergeUnique=(existing,incoming)=>{
      const seen=new Set(existing.map(x=>String(x.transactionHash||"").toLowerCase()+":"+String(x.logIndex??0)));
      for(const item of incoming){
        const key=String(item.transactionHash||"").toLowerCase()+":"+String(item.logIndex??0);
        if(!seen.has(key)){seen.add(key);existing.push(item);}
      }
      existing.sort((a,b)=>a.blockNumber-b.blockNumber||(a.logIndex||0)-(b.logIndex||0));
    };
    mergeUnique(cachedStakes,newStakes);mergeUnique(cachedWithdrawals,newWithdrawals);
    lastScannedBlock=latest;
    persistHistoryCache();
    return {latest,from:historyStart??0,stakes:cachedStakes,withdrawals:cachedWithdrawals,fullHistory:deploymentBlockKnown};
  }

  function renderReferrals(events){
    const body=$("referListBody");if(!body)return;
    body.replaceChildren();
    const firstByWallet=new Map();
    const ordered=[...events].sort((a,b)=>a.blockNumber-b.blockNumber||(a.logIndex||0)-(b.logIndex||0));
    for(const item of ordered){
      const a=item.parsed.args,who=String(a.user).toLowerCase();
      if(!firstByWallet.has(who))firstByWallet.set(who,item);
    }
    const rows=[...firstByWallet.values()];
    if(!rows.length){emptyTable("No direct wallets have completed an eligible first stake yet.");return;}
    rows.forEach((item,index)=>{
      const a=item.parsed.args,row=make("tr");
      const serial=make("td","refer-serial-cell",String(index+1));
      serial.dataset.label="#";
      const walletCell=make("td","refer-wallet-cell");
      walletCell.dataset.label="Wallet address";
      const wallet=String(a.user);
      const walletLink=make("a","refer-wallet-address",wallet);
      walletLink.href="https://polygonscan.com/address/"+encodeURIComponent(wallet);
      walletLink.target="_blank";walletLink.rel="noopener noreferrer";
      walletCell.appendChild(walletLink);
      const stakeCell=make("td","",format(a.amount)+" NAVAA");
      stakeCell.dataset.label="First stake";
      const rewardCell=make("td","refer-reward-cell",format(a.referralReward)+" NAVAA");
      rewardCell.dataset.label="Reward generated";
      const txCell=make("td","refer-tx-cell");
      txCell.dataset.label="Transaction";
      const txLink=make("a","","View transaction");
      txLink.href=txUrl(item.transactionHash);txLink.target="_blank";txLink.rel="noopener noreferrer";
      txCell.appendChild(txLink);
      row.append(serial,walletCell,stakeCell,rewardCell,txCell);
      body.appendChild(row);
    });
  }

  function renderHistory(stakes,withdrawals){
    const box=$("referHistoryList");if(!box)return;
    const rows=[
      ...stakes.map(x=>({kind:"Referral reward generated",gross:BigInt(x.parsed.args.referralReward),fee:0n,net:BigInt(x.parsed.args.referralReward),block:x.blockNumber,hash:x.transactionHash})).filter(x=>x.gross>0n),
      ...withdrawals.map(x=>({kind:"Referral reward withdrawn",gross:BigInt(x.parsed.args.gross),fee:BigInt(x.parsed.args.fee),net:BigInt(x.parsed.args.net),block:x.blockNumber,hash:x.transactionHash}))
    ].sort((a,b)=>b.block-a.block).slice(0,50);
    box.replaceChildren();
    if(!rows.length){box.appendChild(make("div","refer-empty","No referral reward or withdrawal transactions found yet."));return;}
    for(const item of rows){
      const row=make("article","refer-history-item"),left=make("div"),right=make("div","refer-history-amount");
      left.append(make("strong","",item.kind),make("small","","Block "+item.block+" · "+short(item.hash)));
      right.append(make("strong","",format(item.net)+" NAVAA"));
      if(item.fee>0n)right.append(make("small","","Fee "+format(item.fee)+" NAVAA · Gross "+format(item.gross)));
      const link=make("a","","View on PolygonScan");
      link.href=txUrl(item.hash);link.target="_blank";link.rel="noopener noreferrer";
      right.appendChild(link);row.append(left,right);box.appendChild(row);
    }
  }

  function updateWithdrawalHint(balance){
    const input=$("referWithdrawAmount"),hint=$("referAmountHint");if(!input||!hint)return;
    const value=(input.value||"").trim();
    if(balance===undefined){hint.textContent="Connect your wallet to load your reward balance.";return;}
    if(!value){hint.textContent="Available: "+format(balance)+" NAVAA. Enter an amount or select MAX.";return;}
    try{
      const amount=ethers.parseUnits(value,18);
      hint.textContent=amount<=0n?"Enter an amount greater than zero.":amount>balance?"Amount is higher than your available balance.":"Selected "+format(amount)+" NAVAA. Contract fees, if any, are applied on-chain.";
    }catch{hint.textContent="Enter a valid amount with up to 18 decimal places.";}
  }

  async function refresh(){
    if(refreshRunning||!account||!readContract)return;
    refreshRunning=true;
    try{
      const [balance,hasStaked]=await Promise.all([
        readContract.referralBalance(account),
        readContract.hasStaked(account)
      ]);
      canRefer=hasStaked===true;
      updateLink();
      setText("referAvailable",format(balance));
      setText("referClaimable",format(balance));
      const input=$("referWithdrawAmount"),max=$("referMaxBtn"),btn=$("referWithdrawBtn");
      if(input)input.disabled=balance===0n||busy;
      if(max)max.disabled=balance===0n||busy;
      if(btn)btn.disabled=balance===0n||busy;
      if(balance===0n&&input)input.value="";
      updateWithdrawalHint(balance);
      status("Available reward balance read directly from the staking contract.");

      try{
        if(lastScannedBlock===null){emptyTable("Loading referral activity from Polygon Mainnet…");setText("referScanNote","Loading complete referral history…");setText("referTotalCount","Loading…");setText("referLifetimeEarned","Loading…");setText("referWithdrawn","Loading…");}
        const events=await loadAllReferralEvents();
        renderDashboardEvents(events.stakes,events.withdrawals);
        setText("referScanNote",events.fullHistory?"Complete referral event history loaded from Polygon indexed logs.":"Showing recent referral events from block "+events.from.toLocaleString()+". Earlier activity may be missing.");
        status("Referral dashboard updated from Polygon Mainnet.");
      }catch(error){
        console.error("NAVAA referral history scan failed:",error);
        // Keep any verified events already retrieved visible. A failed RPC
        // must not reset the overview back to placeholder dashes.
        renderDashboardEvents(cachedStakes,cachedWithdrawals);
        emptyTable("Some referral history could not be loaded. The totals shown may be incomplete until the next successful scan.");
        const box=$("referHistoryList");if(box)box.replaceChildren(make("div","refer-empty","Referral history is temporarily unavailable. Please retry."));
        setText("referScanNote","Referral history scan was interrupted by the Polygon RPC. Showing verified events retrieved so far; totals may be incomplete.");
        status("Referral history scan interrupted. Displaying retrieved events; retrying on next refresh.",true);
      }
      lastRefreshAt=Date.now();
    }catch(error){
      console.error("NAVAA referral contract read failed:",error);
      setText("referAvailable","Read error");setText("referClaimable","Read error");
      const btn=$("referWithdrawBtn");if(btn)btn.disabled=true;
      status(error?.shortMessage||error?.reason||error?.message||"Could not read referral balance from Polygon.",true);
    }finally{refreshRunning=false;}
  }

  async function setMax(){
    if(!readContract||!account)return;
    try{
      const balance=await readContract.referralBalance(account),input=$("referWithdrawAmount");
      if(input)input.value=ethers.formatUnits(balance,18);
      updateWithdrawalHint(balance);
    }catch(error){status("Could not load the available referral balance.",true);}
  }

  function showReferClaimSuccess(amount,wallet,hash){
    const modal=$("referClaimSuccessModal");
    if(!modal)return;
    $("referClaimSuccessAmount").textContent=Number(ethers.formatUnits(amount,18)).toLocaleString("en-US",{maximumFractionDigits:6})+" NAVAA";
    $("referClaimSuccessWallet").textContent=wallet;
    $("referClaimSuccessTxLink").href="https://polygonscan.com/tx/"+hash;
    modal.hidden=false;
  }
  function closeReferClaimSuccess(){
    const modal=$("referClaimSuccessModal");
    if(modal)modal.hidden=true;
  }

  async function withdraw(){
    if(busy||!account||!readContract||!writeContract)return;
    const input=$("referWithdrawAmount"),value=(input?.value||"").trim();
    if(!value){status("Enter an amount or press MAX.",true);input?.focus();return;}
    let amount;
    try{amount=ethers.parseUnits(value,18);}catch{status("Enter a valid NAVAA amount with up to 18 decimal places.",true);return;}
    if(amount<=0n){status("Withdrawal amount must be greater than zero.",true);return;}
    busy=true;
    const btn=$("referWithdrawBtn"),max=$("referMaxBtn");
    if(btn)btn.disabled=true;if(max)max.disabled=true;if(input)input.disabled=true;
    try{
      const balance=await readContract.referralBalance(account);
      if(amount>balance)throw new Error("Insufficient referral rewards. Available: "+format(balance)+" NAVAA.");
      status("Confirm withdrawal of "+format(amount)+" NAVAA in your wallet.");
      const tx=await writeContract.withdrawReferralReward(amount);
      status("Withdrawal submitted. Waiting for Polygon confirmation…");
      await tx.wait();
      if(input)input.value="";
      showReferClaimSuccess(amount,account,tx.hash);
      status("Withdrawal confirmed. Updating your remaining reward balance…");
      cachedStakes=[];cachedWithdrawals=[];lastScannedBlock=null;
      await refresh();
    }catch(error){
      console.error("NAVAA referral withdrawal failed:",error);
      status(error?.shortMessage||error?.reason||error?.message||"Referral withdrawal failed.",true);
    }finally{busy=false;if(account)await refresh();}
  }

  async function copyLink(){
    const url=linkValue();
    if(!url){setText("referLinkStatus",account?"Complete your first NAVAA stake to unlock your referral link.":"Connect your wallet first.");return;}
    try{
      if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url);
      else{
        const input=$("referLinkInput");input?.focus();input?.select();
        if(!document.execCommand("copy"))throw new Error("Copy is unavailable.");
      }
      setText("referLinkStatus","Referral link copied.");
    }catch(error){setText("referLinkStatus",error.message||"Could not copy the link.");}
  }

  function openShare(url){
    const anchor=document.createElement("a");
    anchor.href=url;anchor.target="_blank";anchor.rel="noopener noreferrer";
    document.body.appendChild(anchor);anchor.click();anchor.remove();
  }
  function shareLink(){
    const url=linkValue();
    if(!url){setText("referLinkStatus",account?"Complete your first NAVAA stake to unlock your referral link.":"Connect your wallet first.");return;}
    const sheet=$("referShareSheet");
    const previewUrl=$("referShareSheetUrl");
    if(previewUrl)previewUrl.textContent=url;
    if(sheet){sheet.classList.add("is-open");sheet.setAttribute("aria-hidden","false");document.body.classList.add("refer-share-open");}
  }
  function closeShareSheet(){
    const sheet=$("referShareSheet");
    if(sheet){sheet.classList.remove("is-open");sheet.setAttribute("aria-hidden","true");}
    document.body.classList.remove("refer-share-open");
  }
  function referralRewardText(){
    const value=($("referLifetimeEarned")?.textContent||"0 NAVAA").trim();
    return value==="—"||!value?"0 NAVAA":value;
  }

  async function createReferralShareFile(rewardLabel=referralRewardText()){
    const image=new Image();
    image.src="./navaa-referral-share.jpg";
    await new Promise((resolve,reject)=>{
      image.onload=resolve;
      image.onerror=()=>reject(new Error("Referral banner could not be loaded."));
    });
    const canvas=document.createElement("canvas");
    canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
    const ctx=canvas.getContext("2d");
    if(!ctx)throw new Error("Image sharing is not supported on this device.");
    const w=canvas.width,h=canvas.height;
    ctx.drawImage(image,0,0,w,h);

    // Correct the artwork: 12% applies to the referred user's first stake.
    const x=w*.065,y=h*.493,cw=w*.56,ch=h*.064;
    const shade=ctx.createLinearGradient(x,0,x+cw,0);
    shade.addColorStop(0,"rgba(2,15,23,.98)");
    shade.addColorStop(1,"rgba(2,15,23,.82)");
    ctx.fillStyle=shade;ctx.fillRect(x,y,cw,ch);
    ctx.fillStyle="#f4fbff";
    ctx.font="600 "+Math.max(18,Math.round(w*.027))+"px Arial";
    ctx.textBaseline="middle";
    ctx.fillText("on your friend's first stake.",x+4,y+ch*.53);

    // Show actual lifetime referral rewards, not projected profit.
    const px=w*.065,py=h*.895,pw=w*.87,ph=h*.075,r=Math.max(12,Math.round(w*.018));
    ctx.beginPath();ctx.moveTo(px+r,py);ctx.lineTo(px+pw-r,py);
    ctx.quadraticCurveTo(px+pw,py,px+pw,py+r);ctx.lineTo(px+pw,py+ph-r);
    ctx.quadraticCurveTo(px+pw,py+ph,px+pw-r,py+ph);ctx.lineTo(px+r,py+ph);
    ctx.quadraticCurveTo(px,py+ph,px,py+ph-r);ctx.lineTo(px,py+r);
    ctx.quadraticCurveTo(px,py,px+r,py);ctx.closePath();
    ctx.fillStyle="rgba(3,18,27,.94)";ctx.fill();
    ctx.strokeStyle="#18d6c5";ctx.lineWidth=Math.max(2,w*.002);ctx.stroke();
    ctx.fillStyle="#9feee8";ctx.font="600 "+Math.max(13,Math.round(w*.018))+"px Arial";
    ctx.textBaseline="middle";ctx.textAlign="left";
    ctx.fillText("LIFETIME REFERRAL REWARDS",px+w*.022,py+ph*.34);
    ctx.fillStyle="#ffe27a";ctx.font="700 "+Math.max(19,Math.round(w*.029))+"px Arial";
    ctx.textAlign="right";ctx.fillText(rewardLabel,px+pw-w*.022,py+ph*.72);
    ctx.textAlign="left";
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
    if(!blob)throw new Error("Could not prepare the referral banner.");
    return new File([blob],"NAVAA-Referral.png",{type:"image/png"});
  }

  function prepareReferralShareFile(){
    const rewardSnapshot=referralRewardText();
    createReferralShareFile(rewardSnapshot).then(file=>{
      if(rewardSnapshot===referralRewardText())referralShareFileCache=file;
    }).catch(error=>console.warn("NAVAA referral banner preparation:",error));
  }

  function referralShareMessage(url){
    return "Join Now NAVAA\n"+url;
  }

  function shareNative(){
    const url=linkValue();if(!url)return;
    const message=referralShareMessage(url);
    if(typeof navigator.share==="function"){
      try{
        const file=referralShareFileCache;
        const options=file&&navigator.canShare?.({files:[file]})
          ?{files:[file],title:"NAVAA Referral Invitation",text:message}
          :{title:"NAVAA Referral Invitation",text:message,url};
        // Invoke Web Share immediately in the click gesture; image is prepared in advance.
        navigator.share(options).then(()=>{
          setText("referLinkStatus",file?"Referral banner and invitation shared. Choose your sharing app.":"Referral invitation shared with your link.");
        }).catch(error=>{
          if(error?.name!=="AbortError")setText("referLinkStatus",error?.message||"Could not open the device share options.");
        });
      }catch(error){
        setText("referLinkStatus",error?.message||"Could not open the device share options.");
      }
    }else{
      copyLink();
      setText("referLinkStatus","Referral link copied. This browser cannot attach the banner; use a phone's share menu to send the image.");
    }
    closeShareSheet();
  }

  async function shareToPlatform(platform){
    const url=linkValue();
    if(!url){setText("referLinkStatus",account?"Complete your first NAVAA stake to unlock your referral link.":"Connect your wallet first.");return;}
    if(typeof navigator.share==="function"){await shareNative();return;}
    const message=referralShareMessage(url);
    const encodedUrl=encodeURIComponent(url),encodedText=encodeURIComponent(message);
    const destinations={
      telegram:"https://t.me/share/url?url="+encodedUrl+"&text="+encodedText,
      whatsapp:"https://wa.me/?text="+encodedText,
      x:"https://twitter.com/intent/tweet?text="+encodedText,
      facebook:"https://www.facebook.com/sharer/sharer.php?u="+encodedUrl
    };
    if(platform==="instagram"){
      await copyLink();openShare("https://www.instagram.com/");
      setText("referLinkStatus","Referral link copied. Add the banner image from your device, then paste the caption.");
      return;
    }
    if(destinations[platform])openShare(destinations[platform]);
  }

  async function waitForMainWallet(){
    for(let i=0;i<40;i++){
      try{if(await connectWallet()){updateLink();await refresh();return true;}}
      catch(error){status(error.message||"Could not connect referral dashboard to wallet.",true);return false;}
      await new Promise(resolve=>setTimeout(resolve,300));
    }
    status("Wallet connection was not detected. Please reconnect.",true);return false;
  }

  function bind(){
    document.querySelectorAll("[data-refer-claim-modal-close]").forEach(button=>button.addEventListener("click",closeReferClaimSuccess));
    document.addEventListener("keydown",event=>{if(event.key==="Escape")closeReferClaimSuccess();});
    $("referCopyBtn")?.addEventListener("click",copyLink);
    $("referShareBtn")?.addEventListener("click",shareLink);
    $("referBottomShareBtn")?.addEventListener("click",()=>{$("referShareBtn")?.click();});
    document.querySelectorAll("[data-refer-sheet-close]").forEach(button=>button.addEventListener("click",closeShareSheet));
    document.querySelectorAll("[data-refer-sheet-action]").forEach(button=>{
      button.addEventListener("click",async()=>{
        const action=button.dataset.referSheetAction;
        if(action==="more"){await shareNative();return;}
        if(action==="copy"){await copyLink();closeShareSheet();return;}
        shareToPlatform(action);closeShareSheet();
      });
    });
    document.addEventListener("keydown",event=>{if(event.key==="Escape")closeShareSheet();});
    const referralInput=$("referLinkInput");
    if(referralInput){
      let touchX=0,touchScroll=0,dragging=false;
      referralInput.addEventListener("touchstart",event=>{
        if(event.touches.length!==1)return;
        touchX=event.touches[0].clientX;touchScroll=referralInput.scrollLeft;dragging=true;
      },{passive:true});
      referralInput.addEventListener("touchmove",event=>{
        if(!dragging||event.touches.length!==1)return;
        const delta=touchX-event.touches[0].clientX;
        if(Math.abs(delta)>2){event.preventDefault();referralInput.scrollLeft=touchScroll+delta;}
      },{passive:false});
      ["touchend","touchcancel"].forEach(name=>referralInput.addEventListener(name,()=>{dragging=false;},{passive:true}));
    }
    document.querySelectorAll("[data-refer-social]").forEach(button=>{
      button.addEventListener("click",()=>shareToPlatform(button.dataset.referSocial));
    });
    $("referWithdrawBtn")?.addEventListener("click",withdraw);
    $("referMaxBtn")?.addEventListener("click",setMax);
    $("referWithdrawAmount")?.addEventListener("input",()=>{
      if(!account||!readContract){updateWithdrawalHint(undefined);return;}
      readContract.referralBalance(account).then(updateWithdrawalHint).catch(()=>updateWithdrawalHint(undefined));
    });
    $("connectBtn")?.addEventListener("click",waitForMainWallet);
    document.querySelectorAll('[data-page-target="refer"]').forEach(button=>{
      button.addEventListener("click",()=>setTimeout(()=>{if(account)refresh();},350));
    });
    // Wallet lifecycle listeners are registered once in init().
  }

  async function handleReferralWalletChange(){
    account=null;signer=null;readContract=null;writeContract=null;
    cacheLoadedFor=null;lastScannedBlock=null;cachedStakes=[];cachedWithdrawals=[];
    eventProviders=[];eventProvider=null;deploymentBlock=null;historyStart=null;deploymentBlockKnown=false;
    reset();
    try{
      if(await connectWallet()){
        updateLink();
        await refresh();
      }
    }catch(error){
      status(error.message||"Referral dashboard could not connect to Polygon.",true);
    }
  }

  async function init(){
    bind();reset();
    try{if(await connectWallet()){updateLink();await refresh();}}
    catch(error){status(error.message||"Referral dashboard could not connect to Polygon.",true);}
    if(window.ethereum?.on){
      window.ethereum.removeListener?.("accountsChanged",handleReferralWalletChange);
      window.ethereum.on("accountsChanged",handleReferralWalletChange);
      window.ethereum.on("chainChanged",()=>window.location.reload());
    }
    if(refreshTimer)clearInterval(refreshTimer);
    refreshTimer=setInterval(()=>{
      if(account&&!busy&&$("pageRefer")?.classList.contains("active")&&Date.now()-lastRefreshAt>25000)refresh();
    },5000);
  }

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();


/* 06. NAVAA SEND & RECEIVE — direct ERC-20 transfers on Polygon */
(() => {
  "use strict";
  if (window.NAVAA_TRANSFER_INITIALIZED) return;
  window.NAVAA_TRANSFER_INITIALIZED = true;
  const TOKEN = "0x82dba663278ADF0c398c1795a31760c7a76CA932";
  const ABI = ["function balanceOf(address) view returns (uint256)","function decimals() view returns (uint8)","function transfer(address to,uint256 amount) returns (bool)"];
  const $ = id => document.getElementById(id);
  let provider=null, signer=null, token=null, account=null, decimals=18, balance=0n, busy=false;
  function status(id,msg,error=false){const el=$(id);if(el){el.textContent=msg;el.style.color=error?"#e05b68":"";}}
  function fmt(v){return Number(ethers.formatUnits(v,decimals)).toLocaleString("en-US",{maximumFractionDigits:6});}
  function disconnected(){ $("transferAvailableBalance").textContent="—";$("transferReceiveAddress").textContent="Connect wallet to view address";$("transferCopyAddressBtn").disabled=true;$("transferSendBtn").disabled=true;$("transferQrCode").replaceChildren();status("transferSendStatus","Connect your wallet to send NAVAA.");status("transferReceiveStatus","Your address and QR code will appear here.");}
  async function refresh(){if(!token||!account)return;balance=await token.balanceOf(account);$("transferAvailableBalance").textContent=fmt(balance);validateAmount();}
  function receive(){if(!account)return;$("transferReceiveAddress").textContent=account;$("transferCopyAddressBtn").disabled=false;const qr=$("transferQrCode");qr.replaceChildren();if(window.QRCode)new QRCode(qr,{text:account,width:180,height:180,colorDark:"#080D1C",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});else qr.textContent="QR code unavailable. Copy the address below.";status("transferReceiveStatus","Your Polygon wallet address is ready to receive NAVAA.");}
  async function connect(prompt=false){if(!window.ethereum)throw Error("Open NAVAA in MetaMask, Trust Wallet or SafePal.");provider=new ethers.BrowserProvider(window.ethereum,"any");const accounts=await window.ethereum.request({method:prompt?"eth_requestAccounts":"eth_accounts"});if(!accounts?.length){account=signer=token=null;balance=0n;disconnected();return false;}const net=await provider.getNetwork();if(net.chainId!==137n)throw Error("Please switch your wallet to Polygon Mainnet.");account=ethers.getAddress(accounts[0]);signer=await provider.getSigner();token=new ethers.Contract(TOKEN,ABI,signer);decimals=Number(await token.decimals());await refresh();receive();return true;}
  function validateAmount(){const raw=($("transferAmount").value||"").trim();let amount=0n;try{if(raw)amount=ethers.parseUnits(raw,decimals);}catch{}const ok=!!account&&!busy&&amount>0n&&amount<=balance;$("transferSendBtn").disabled=!ok;if(raw&&amount<=0n)status("transferSendStatus","Enter a valid amount greater than zero.",true);else if(raw&&amount>balance)status("transferSendStatus","Insufficient NAVAA balance.",true);else if(raw&&ok)status("transferSendStatus","Ready to send. Confirm the transaction in your wallet.");else if(!raw)status("transferSendStatus","Enter an amount to continue.");}
  async function send() {
    if (busy) return;
    busy = true;
    try {
      if (!account && !(await connect(true))) return;
      const transferAccount = account;
      const transferSigner = signer;
      const transferToken = token;
      if (!transferAccount || !transferSigner || !transferToken) throw Error("Connect your wallet first.");

      const to = ethers.getAddress(($("transferRecipient").value || "").trim());
      if (to.toLowerCase() === transferAccount.toLowerCase()) throw Error("You cannot send NAVAA to the same wallet.");
      const raw = ($("transferAmount").value || "").trim();
      if (!raw) throw Error("Enter the NAVAA amount.");
      const amount = ethers.parseUnits(raw, decimals);
      if (amount <= 0n) throw Error("Amount must be greater than zero.");

      balance = await transferToken.balanceOf(transferAccount);
      if (amount > balance) throw Error("Insufficient NAVAA balance.");

      // Verify the selected account, signer and Polygon network immediately before signing.
      const activeAccounts = await window.ethereum.request({ method: "eth_accounts" });
      const activeAccount = activeAccounts?.[0] ? ethers.getAddress(activeAccounts[0]) : null;
      const activeChain = await window.ethereum.request({ method: "eth_chainId" });
      const signerAddress = await transferSigner.getAddress();
      if (!activeAccount || activeAccount.toLowerCase() !== transferAccount.toLowerCase() ||
          signerAddress.toLowerCase() !== transferAccount.toLowerCase()) {
        throw Error("Wallet account changed. Reconnect before sending NAVAA.");
      }
      if (BigInt(activeChain) !== 137n) throw Error("Switch your wallet to Polygon Mainnet before sending.");

      $("transferSendBtn").disabled = true;
      $("transferSendBtn").textContent = "Processing…";
      status("transferSendStatus", "Confirm the NAVAA transfer in your wallet.");
      const transferContract = new ethers.Contract(TOKEN, ABI, transferSigner);
      const tx = await transferContract.transfer(to, amount);
      status("transferSendStatus", "Transaction submitted. Waiting for Polygon confirmation…");
      const receipt = await tx.wait();
      if (!receipt || Number(receipt.status) !== 1) throw Error("The transaction was not successful.");

      $("transferAmount").value = "";
      await refresh();
      status("transferSendStatus", "Sent " + fmt(amount) + " NAVAA successfully. Transaction: " + tx.hash);
      showSuccess(amount, to, tx.hash);
      window.dispatchEvent(new Event("navaa:refresh-balance"));
    } catch (e) {
      console.error("NAVAA transfer failed:", e);
      status("transferSendStatus", e.shortMessage || e.reason || e.message || "NAVAA transfer failed.", true);
    } finally {
      busy = false;
      $("transferSendBtn").textContent = "Send NAVAA";
      if (!$("transferAmount").value.trim()) $("transferSendBtn").disabled = !account;
      else validateAmount();
    }
  }
  function tab(name){const send=name==="send";$("transferSendPanel").hidden=!send;$("transferReceivePanel").hidden=send;$("transferSendTab").classList.toggle("active",send);$("transferReceiveTab").classList.toggle("active",!send);$("transferSendTab").setAttribute("aria-selected",String(send));$("transferReceiveTab").setAttribute("aria-selected",String(!send));}
  function showSuccess(amount,to,hash){$("transferSuccessAmount").textContent=fmt(amount)+" NAVAA";$("transferSuccessRecipient").textContent=to;$("transferSuccessTxLink").href="https://polygonscan.com/tx/"+hash;$("transferSuccessModal").hidden=false;}
  function closeModal(which){$("transferSuccessModal").hidden=true;}
  async function copy(){if(!account)return;try{await navigator.clipboard.writeText(account);status("transferReceiveStatus","Wallet address copied.");}catch{status("transferReceiveStatus","Copy unavailable. Select and copy the address manually.",true);}}
  async function init(){
    $("transferSendTab").addEventListener("click",()=>tab("send"));$("transferReceiveTab").addEventListener("click",()=>tab("receive"));$("transferSendBtn").addEventListener("click",send);$("transferAmount").addEventListener("input",validateAmount);
    $("transferMaxBtn").addEventListener("click",()=>{if(!account){status("transferSendStatus","Connect your wallet first.");return;}$("transferAmount").value=ethers.formatUnits(balance,decimals);validateAmount();});
    $("transferCopyAddressBtn").addEventListener("click",copy);
    document.querySelectorAll("[data-transfer-modal-close]").forEach(button=>button.addEventListener("click",()=>closeModal(button.dataset.transferModalClose)));
    document.addEventListener("keydown",event=>{if(event.key==="Escape"){$("transferSuccessModal").hidden=true;}});
    $("transferBackBtn").addEventListener("click",()=>{if(history.state?.navaaPage)history.back();else $("homeLogoBtn").click();});
    document.querySelectorAll("[data-transfer-tab]").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.transferTab)));
    window.addEventListener("navaa:pagechange",e=>{if(e.detail?.page==="transfer"){tab("send");connect(false).catch(err=>status("transferSendStatus",err.message,true));}});
    if(window.ethereum?.on){window.ethereum.on("accountsChanged",()=>connect(false).catch(e=>{disconnected();status("transferSendStatus",e.message,true);}));window.ethereum.on("chainChanged",()=>connect(false).catch(e=>{disconnected();status("transferSendStatus",e.message,true);}));}
    disconnected();try{await connect(false);}catch(e){status("transferSendStatus",e.message||"Wallet is not connected to Polygon.",true);}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();

/* ==========================================================
   NAVAA EXCHANGE — FIXED-RATE CONTRACT INTEGRATION
   Separate module. Existing wallet, Earn and Referral logic untouched.
========================================================== */
(() => {
  "use strict";
  if (window.NAVAA_EXCHANGE_INITIALIZED) return;
  window.NAVAA_EXCHANGE_INITIALIZED = true;

  const EXCHANGE_ADDRESS = "0xf31f82837b89f4d9a37b8e700cb175893766dd8f";
  const TOKEN_ADDRESS = "0x82dba663278ADF0c398c1795a31760c7a76CA932";
  const POLYGON_CHAIN_ID = 137n;
  const RPC_URL = "https://polygon.drpc.org";
  const TOKEN_UNIT = 10n ** 18n;
  const SLIPPAGE_BPS = 50n;
  const BPS_DENOMINATOR = 10000n;

  const EXCHANGE_ABI = [
    "function navaa() view returns (address)",
    "function owner() view returns (address)",
    "function feeWallet() view returns (address)",
    "function buyRate() view returns (uint256)",
    "function sellRate() view returns (uint256)",
    "function paused() view returns (bool)",
    "function quoteBuy(uint256) view returns (uint256 feePOL,uint256 netPOL,uint256 navaaOut,bool executable)",
    "function quoteSell(uint256) view returns (uint256 feeNAVAA,uint256 netNAVAA,uint256 polOut,bool executable)",
    "function buy(uint256 minNAVAAOut,uint256 deadline) payable",
    "function sell(uint256 grossNAVAA,uint256 minPOLOut,uint256 deadline)"
  ];
  const TOKEN_ABI = [
    "function balanceOf(address) view returns (uint256)",
    "function allowance(address,address) view returns (uint256)",
    "function approve(address,uint256) returns (bool)",
    "function decimals() view returns (uint8)"
  ];

  const $ = id => document.getElementById(id);
  const rpcProvider = new ethers.JsonRpcProvider(RPC_URL);
  let readProvider = rpcProvider;
  let browserProvider = null;
  let contractRead = null;
  let tokenRead = null;
  let account = null;
  let walletOnPolygon = false;
  let paused = false;
  let buyRate = 0n;
  let sellRate = 0n;
  let polBalance = 0n;
  let navaaBalance = 0n;
  let allowance = 0n;
  let mode = "buy";
  let currentQuote = null;
  let busy = false;
  let quoteTimer = null;
  let quoteRequestId = 0;
  let lastRefresh = 0;

  let exchangeSuccessReturnFocus = null;

  function showExchangeSuccess(kind, inputAmount, outputAmount, txHash) {
    const modal = $("exSuccessModal");
    if (!modal) return;
    const isApproval = kind === "approval";
    const isBuy = kind === "buy";
    $("exSuccessKicker").textContent = isApproval ? "TOKEN APPROVAL CONFIRMED" : "NAVAA EXCHANGE";
    $("exSuccessTitle").textContent = isApproval ? "Approval successful" : (isBuy ? "Buy successful" : "Sell successful");
    $("exSuccessMessage").textContent = isApproval
      ? "NAVAA spending approval is confirmed on Polygon. Your tokens are ready for the next step."
      : (isBuy ? "Your NAVAA purchase has been confirmed on Polygon Mainnet." : "Your NAVAA sale has been confirmed and the POL payout has been processed.");
    $("exSuccessInputLabel").textContent = isApproval ? "Approved allowance" : (isBuy ? "You paid" : "You sold");
    $("exSuccessOutputLabel").textContent = isApproval ? "Next step" : (isBuy ? "You received" : "You received");
    $("exSuccessInput").textContent = isApproval ? inputAmount + " NAVAA" : inputAmount;
    $("exSuccessOutput").textContent = isApproval ? "Sell NAVAA" : outputAmount;
    const link = $("exSuccessTx");
    if (txHash) {
      link.href = "https://polygonscan.com/tx/" + txHash;
      link.hidden = false;
    } else {
      link.removeAttribute("href");
      link.hidden = true;
    }
    $("exSuccessDone").textContent = isApproval ? "Continue to Sell" : "Done";
    $("exSuccessDone").dataset.next = isApproval ? "sell" : "";
    exchangeSuccessReturnFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("ex-success-open");
    $("exSuccessDone").focus();
  }

  function closeExchangeSuccess() {
    const modal = $("exSuccessModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("ex-success-open");
    if (exchangeSuccessReturnFocus && typeof exchangeSuccessReturnFocus.focus === "function") exchangeSuccessReturnFocus.focus();
  }

  function setStatus(message, kind = "info") {
    const node = $("exStatus");
    if (!node) return;
    const useful = kind === "error" || kind === "warning" ||
      (kind === "info" && /transaction|approval|confirm|switch|connect/i.test(message)) ||
      (kind === "success" && /trade confirmed|approval confirmed/i.test(message));
    node.textContent = useful ? message : "";
    node.dataset.kind = kind;
    node.hidden = !useful;
  }

  function shortAddress(value) {
    return value ? value.slice(0, 6) + "…" + value.slice(-4) : "—";
  }

  // Exchange balances follow the main app's explicit wallet connection state.
  function isMainWalletConnected() {
    const label = $("connectBtn")?.textContent?.trim() || "";
    return /^0x[0-9a-f]{40}$/i.test(label) ||
      /^0x[0-9a-f]{4}\.\.\.[0-9a-f]{4}$/i.test(label);
  }

  function updateQuoteVisibility() {
    const amount = parseAmount($("exAmount")?.value);
    const visible = !!account && walletOnPolygon && amount !== null && amount > 0n;
    const panel = $("exQuoteDetails");
    if (panel) {
      panel.classList.toggle("is-visible", visible);
      panel.setAttribute("aria-hidden", visible ? "false" : "true");
    }
    const rateWrap = $("exRateWrap");
    if (rateWrap) rateWrap.hidden = !visible;
  }

  function clearQuoteDisplay() {
    currentQuote = null;
    if ($("exOutputAmount")) $("exOutputAmount").textContent = "—";
    if ($("exFeeValue")) $("exFeeValue").textContent = "—";
    if ($("exMinValue")) $("exMinValue").textContent = "—";
    if ($("exRateValue")) $("exRateValue").textContent = "";
    updateQuoteVisibility();
  }

  function clearExchangeWalletBalances() {
    account = null;
    walletOnPolygon = false;
    polBalance = 0n;
    navaaBalance = 0n;
    allowance = 0n;
    if ($("exInputBalance")) $("exInputBalance").textContent = "—";
    if ($("exOutputBalance")) $("exOutputBalance").textContent = "Balance: —";
    if ($("exPolBalance")) $("exPolBalance").textContent = "—";
    if ($("exWalletNavaa")) $("exWalletNavaa").textContent = "—";
    clearQuoteDisplay();
    updateTradeButton();
  }

  function formatAmount(raw, digits = 6) {
    try {
      const value = Number(ethers.formatUnits(raw, 18));
      if (!Number.isFinite(value)) return "—";
      return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: digits });
    } catch (_) { return "—"; }
  }

  function formatRate(raw) {
    try {
      const value = Number(ethers.formatUnits(raw, 18));
      if (!Number.isFinite(value)) return "—";
      return value.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 8 });
    } catch (_) { return "—"; }
  }

  function parseAmount(value) {
    const raw = String(value || "").trim();
    if (!raw || !/^\d+(\.\d{0,18})?$/.test(raw)) return null;
    try { return ethers.parseUnits(raw, 18); }
    catch (_) { return null; }
  }

  function updateRateDisplay() {
    const rateNode = $("exRateValue");
    if (!rateNode) return;
    const amount = parseAmount($("exAmount")?.value);
    if (!account || !walletOnPolygon || amount === null || amount <= 0n) {
      rateNode.textContent = "";
      updateQuoteVisibility();
      return;
    }
    updateQuoteVisibility();
    if (mode === "buy") {
      const inverseBuyRate = buyRate > 0n ? (TOKEN_UNIT * TOKEN_UNIT) / buyRate : 0n;
      rateNode.textContent = inverseBuyRate > 0n
        ? "1 POL = " + formatRate(inverseBuyRate) + " NAVAA"
        : "—";
    } else {
      rateNode.textContent = sellRate > 0n
        ? "1 NAVAA = " + formatRate(sellRate) + " POL"
        : "—";
    }
  }

  function updateModeUI() {
    const buy = mode === "buy";
    $("exInputLabel").textContent = "Pay";
    $("exOutputLabel").textContent = "Receive";
    $("exInputSymbol").outerHTML = buy
      ? '<span class="ex-token-symbol ex-token-symbol-pol" id="exInputSymbol" aria-label="Polygon logo"><svg viewBox="0 0 32 32" role="img" aria-hidden="true"><path d="M19.2 8.2 25 11.5v6.8l-5.8 3.3-5.8-3.3v-6.8zM6.9 14.7l5.8 3.3v6.7l-5.8 3.4-5.8-3.4V18z" transform="translate(3 -3)" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg></span>'
      : '<img class="ex-token-symbol ex-token-symbol-navaa" id="exInputSymbol" src="./input-logo.png" alt="NAVAA logo" width="25" height="25">';
    $("exOutputSymbol").outerHTML = buy
      ? '<img class="ex-token-symbol ex-token-symbol-navaa" id="exOutputSymbol" src="./input-logo.png" alt="NAVAA logo" width="25" height="25">'
      : '<span class="ex-token-symbol ex-token-symbol-pol" id="exOutputSymbol" aria-label="Polygon logo"><svg viewBox="0 0 32 32" role="img" aria-hidden="true"><path d="M19.2 8.2 25 11.5v6.8l-5.8 3.3-5.8-3.3v-6.8zM6.9 14.7l5.8 3.3v6.7l-5.8 3.4-5.8-3.4V18z" transform="translate(3 -3)" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg></span>';
    $("exInputToken").textContent = buy ? "POL" : "NAVAA";
    $("exOutputToken").textContent = buy ? "NAVAA" : "POL";
    $("exInputBalance").textContent = account
      ? (buy ? formatAmount(polBalance) + " POL" : formatAmount(navaaBalance) + " NAVAA")
      : "—";
    $("exOutputBalance").textContent = "Balance: " + (account
      ? (buy ? formatAmount(navaaBalance) + " NAVAA" : formatAmount(polBalance) + " POL")
      : "—");
    $("exOutputAmount").textContent = "0.00";
    $("exFeeValue").textContent = "—";
    updateRateDisplay();
    $("exMinValue").textContent = "—";
    updateQuoteVisibility();
    currentQuote = null;
    updateTradeButton();
    scheduleQuote();
  }

  function updateTradeButton() {
    const button = $("exTradeBtn");
    if (!button) return;
    let label = mode === "buy" ? "Buy" : "Sell";
    let disabled = busy;

    if (busy) label = "Please wait…";
    else if (!account) { label = "Connect Wallet"; disabled = false; }
    else if (!walletOnPolygon) { label = "Switch to Polygon"; disabled = false; }
    else if (paused) { label = "Exchange Paused"; disabled = true; }
    else if (!currentQuote || currentQuote.raw <= 0n || !currentQuote.executable) { label = "Enter a valid amount"; disabled = true; }
    else if (mode === "buy" && currentQuote.raw > polBalance) { label = "Insufficient POL balance"; disabled = true; }
    else if (mode === "sell" && currentQuote.raw > navaaBalance) { label = "Insufficient NAVAA balance"; disabled = true; }
    else if (mode === "sell" && allowance < currentQuote.raw) { label = "Approve NAVAA"; disabled = false; }

    button.disabled = disabled;
    button.textContent = label;
  }

  function scheduleQuote() {
    clearTimeout(quoteTimer);
    currentQuote = null;
    updateTradeButton();
    quoteTimer = setTimeout(refreshQuote, 220);
  }

  async function refreshQuote() {
    if (!contractRead) return;
    const requestId = ++quoteRequestId;
    if (!account || !walletOnPolygon) {
      clearQuoteDisplay();
      setStatus("Connect your wallet to Polygon Mainnet to calculate a quote.", "info");
      updateTradeButton();
      return;
    }
    const raw = parseAmount($("exAmount").value);
    currentQuote = null;

    if (raw === null || raw <= 0n) {
      $("exOutputAmount").textContent = "0.00";
      $("exFeeValue").textContent = "—";
      $("exMinValue").textContent = "—";
      updateRateDisplay();
      setStatus(paused ? "Exchange is currently paused by the contract owner." : "Enter an amount to get a live on-chain quote.");
      updateTradeButton();
      return;
    }

    try {
      const quote = mode === "buy"
        ? await contractRead.quoteBuy(raw)
        : await contractRead.quoteSell(raw);
      if (requestId !== quoteRequestId) return;
      const fee = quote[0];
      const output = mode === "buy" ? quote[2] : quote[2];
      const executable = quote[3];
      const minimum = output * (BPS_DENOMINATOR - SLIPPAGE_BPS) / BPS_DENOMINATOR;
      currentQuote = { raw, fee, output, minimum, executable };

      $("exOutputAmount").textContent = formatAmount(output);
      $("exFeeValue").textContent = mode === "buy"
        ? formatAmount(fee) + " POL"
        : formatAmount(fee) + " NAVAA";
      updateRateDisplay();
      $("exMinValue").textContent = formatAmount(minimum) + (mode === "buy" ? " NAVAA" : " POL");

      if (paused) setStatus("Exchange is paused. Trading is temporarily disabled.", "warning");
      else if (!executable) setStatus(mode === "buy"
        ? "This quote cannot execute. The contract may not have enough NAVAA reserve."
        : "This quote cannot execute. The contract may not have enough POL reserve.", "warning");
      else if (mode === "buy" && raw > polBalance && account) setStatus("Your POL balance is lower than this payment amount.", "warning");
      else if (mode === "sell" && raw > navaaBalance && account) setStatus("Your NAVAA balance is lower than this sell amount.", "warning");
      else setStatus("Live quote received from the exchange contract. Minimum output includes 0.5% slippage protection.", "success");

      if (mode === "sell" && account) {
        try { allowance = await tokenRead.allowance(account, EXCHANGE_ADDRESS); }
        catch (_) { allowance = 0n; }
      } else allowance = 0n;
    } catch (error) {
      if (requestId !== quoteRequestId) return;
      setStatus(error.shortMessage || error.reason || "Unable to fetch the live contract quote. Please refresh.", "error");
    }
    if (requestId === quoteRequestId) updateTradeButton();
  }

  async function refreshData() {
    if (busy) return;
    try {
      browserProvider = null;
      walletOnPolygon = false;
      account = null;
      polBalance = 0n;
      navaaBalance = 0n;
      $("exInputBalance").textContent = "—";
      $("exOutputBalance").textContent = "Balance: —";
      clearQuoteDisplay();
      if (window.ethereum) {
        try {
          const accounts = await window.ethereum.request({ method: "eth_accounts" });
          account = accounts && accounts.length && isMainWalletConnected()
            ? ethers.getAddress(accounts[0])
            : null;
          if (account) {
            browserProvider = new ethers.BrowserProvider(window.ethereum, "any");
            try {
              const net = await browserProvider.getNetwork();
              walletOnPolygon = net.chainId === POLYGON_CHAIN_ID;
            } catch (_) {
              walletOnPolygon = false;
            }
          }
        } catch (_) {
          browserProvider = null;
          account = null;
          walletOnPolygon = false;
        }
      }

      readProvider = walletOnPolygon && browserProvider ? browserProvider : rpcProvider;
      contractRead = new ethers.Contract(EXCHANGE_ADDRESS, EXCHANGE_ABI, readProvider);
      tokenRead = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, readProvider);

      const [code, deployedToken, ...values] = await Promise.all([
        readProvider.getCode(EXCHANGE_ADDRESS),
        contractRead.navaa(),
        contractRead.buyRate(),
        contractRead.sellRate(),
        contractRead.paused()
      ]);
      if (!code || code === "0x") throw new Error("Exchange contract code was not found on Polygon Mainnet.");
      if (deployedToken.toLowerCase() !== TOKEN_ADDRESS.toLowerCase()) {
        throw new Error("The deployed exchange contract is linked to a different NAVAA token address.");
      }
      buyRate = values[0];
      sellRate = values[1];
      paused = values[2];

      if (account) {
        const balancesPromise = Promise.all([
          readProvider.getBalance(account),
          tokenRead.balanceOf(account)
        ]);
        const allowancePromise = mode === "sell"
          ? tokenRead.allowance(account, EXCHANGE_ADDRESS).catch(() => 0n)
          : Promise.resolve(0n);
        const [balances, currentAllowance] = await Promise.all([balancesPromise, allowancePromise]);
        polBalance = balances[0];
        navaaBalance = balances[1];
        allowance = currentAllowance;
      } else {
        polBalance = 0n;
        navaaBalance = 0n;
        allowance = 0n;
      }

      $("exInputBalance").textContent = account
        ? (mode === "buy" ? formatAmount(polBalance) + " POL" : formatAmount(navaaBalance) + " NAVAA")
        : "—";
      $("exOutputBalance").textContent = "Balance: " + (account
        ? (mode === "buy" ? formatAmount(navaaBalance) + " NAVAA" : formatAmount(polBalance) + " POL")
        : "—");
      updateRateDisplay();
      lastRefresh = Date.now();

      const networkBadge = $("exWalletState");
      if (paused) setStatus("Exchange is paused by the contract owner. You can still view rates and reserves.", "warning");
      else if (!walletOnPolygon && account) setStatus("Switch your wallet to Polygon Mainnet before trading.", "warning");
      else if (networkBadge) setStatus("Connected to the verified NAVAA exchange contract on Polygon Mainnet.", "success");
      else setStatus("Live contract data loaded.", "success");

      updateTradeButton();
      if ($("exAmount").value.trim()) await refreshQuote();
    } catch (error) {
      account = null;
      walletOnPolygon = false;
      polBalance = 0n;
      navaaBalance = 0n;
      $("exInputBalance").textContent = "—";
      $("exOutputBalance").textContent = "Balance: —";
      clearQuoteDisplay();
      setStatus(error.shortMessage || error.reason || error.message || "Could not connect to the exchange contract.", "error");
      $("exWalletState").textContent = "Contract data unavailable. Check your network connection and refresh.";
      updateTradeButton();
    }
  }

  async function switchPolygon() {
    if (!window.ethereum) {
      setStatus("Open NAVAA in MetaMask, Trust Wallet or SafePal to connect.", "warning");
      return;
    }
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x89" }]
      });
    } catch (error) {
      if (error.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: "0x89",
            chainName: "Polygon Mainnet",
            nativeCurrency: { name: "POL", symbol: "POL", decimals: 18 },
            rpcUrls: [RPC_URL],
            blockExplorerUrls: ["https://polygonscan.com"]
          }]
        });
      } else {
        throw error;
      }
    }
    await refreshData();
  }

  async function handleTrade() {
    if (busy) return;
    if (!account) {
      $("connectBtn")?.click();
      setStatus("Approve the wallet connection request to continue.", "info");
      return;
    }
    if (!walletOnPolygon) {
      try { await switchPolygon(); }
      catch (error) { setStatus(error.message || "Could not switch to Polygon Mainnet.", "error"); }
      return;
    }

    // Snapshot the exact quote and wallet context used for this transaction.
    const tradeAccount = account;
    const tradeMode = mode;
    const raw = parseAmount($("exAmount").value);
    const quote = currentQuote;
    if (raw === null || raw <= 0n || !quote || quote.raw !== raw || !quote.executable) {
      setStatus("Enter a valid amount and wait for its latest executable quote.", "warning");
      scheduleQuote();
      return;
    }
    if (tradeMode === "buy" && raw > polBalance) {
      setStatus("Insufficient POL balance for this purchase.", "warning");
      return;
    }
    if (tradeMode === "sell" && raw > navaaBalance) {
      setStatus("Insufficient NAVAA balance for this sale.", "warning");
      return;
    }

    busy = true;
    let refreshAfterTrade = false;
    updateTradeButton();

    try {
      if (!window.ethereum) throw new Error("Wallet provider is unavailable. Reconnect your wallet.");
      const activeAccounts = await window.ethereum.request({ method: "eth_accounts" });
      const activeAccount = activeAccounts?.[0] ? ethers.getAddress(activeAccounts[0]) : null;
      const activeChain = await window.ethereum.request({ method: "eth_chainId" });
      if (!activeAccount || activeAccount.toLowerCase() !== tradeAccount.toLowerCase()) {
        throw new Error("Wallet account changed. Please refresh the exchange quote and try again.");
      }
      if (BigInt(activeChain) !== POLYGON_CHAIN_ID) {
        throw new Error("Wallet network changed. Switch back to Polygon Mainnet and try again.");
      }

      const signer = await browserProvider.getSigner();
      const signerAddress = await signer.getAddress();
      if (signerAddress.toLowerCase() !== tradeAccount.toLowerCase()) {
        throw new Error("Wallet signer does not match the selected account. Reconnect and try again.");
      }

      if (tradeMode === "sell") {
        const tokenWrite = new ethers.Contract(TOKEN_ADDRESS, TOKEN_ABI, signer);
        const currentAllowance = await tokenWrite.allowance(tradeAccount, EXCHANGE_ADDRESS);
        if (currentAllowance < raw) {
          setStatus("Confirm NAVAA approval in your wallet. This is a separate token approval transaction.", "info");
          const approvalTx = await tokenWrite.approve(EXCHANGE_ADDRESS, raw);
          setStatus("NAVAA approval submitted. Waiting for Polygon confirmation…", "info");
          const approvalReceipt = await approvalTx.wait();
          if (!approvalReceipt || approvalReceipt.status !== 1) throw new Error("NAVAA approval transaction failed.");

          // Do not trust the previous account/network state after a wallet prompt.
          const postApprovalAccounts = await window.ethereum.request({ method: "eth_accounts" });
          const postApprovalAccount = postApprovalAccounts?.[0] ? ethers.getAddress(postApprovalAccounts[0]) : null;
          const postApprovalChain = await window.ethereum.request({ method: "eth_chainId" });
          if (!postApprovalAccount || postApprovalAccount.toLowerCase() !== tradeAccount.toLowerCase() ||
              BigInt(postApprovalChain) !== POLYGON_CHAIN_ID) {
            throw new Error("Wallet account or network changed during approval. Reconnect and refresh the quote before selling.");
          }
          allowance = await tokenWrite.allowance(tradeAccount, EXCHANGE_ADDRESS);
          updateTradeButton();
          setStatus("NAVAA approval confirmed. Press Sell NAVAA to complete your trade.", "success");
          showExchangeSuccess("approval", formatAmount(raw), "", approvalTx.hash);
          return;
        }
      }

      // Recheck wallet context immediately before submitting the trade.
      const finalAccounts = await window.ethereum.request({ method: "eth_accounts" });
      const finalAccount = finalAccounts?.[0] ? ethers.getAddress(finalAccounts[0]) : null;
      const finalChain = await window.ethereum.request({ method: "eth_chainId" });
      if (!finalAccount || finalAccount.toLowerCase() !== tradeAccount.toLowerCase() ||
          BigInt(finalChain) !== POLYGON_CHAIN_ID) {
        throw new Error("Wallet account or network changed. No trade was submitted; refresh the quote and try again.");
      }

      const exchangeWrite = new ethers.Contract(EXCHANGE_ADDRESS, EXCHANGE_ABI, signer);
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 600);
      let tx;
      if (tradeMode === "buy") {
        const minNAVAAOut = quote.output * (BPS_DENOMINATOR - SLIPPAGE_BPS) / BPS_DENOMINATOR;
        tx = await exchangeWrite.buy(minNAVAAOut, deadline, { value: raw });
      } else {
        const minPOLOut = quote.output * (BPS_DENOMINATOR - SLIPPAGE_BPS) / BPS_DENOMINATOR;
        tx = await exchangeWrite.sell(raw, minPOLOut, deadline);
      }

      setStatus("Transaction submitted. Waiting for Polygon confirmation…", "info");
      const receipt = await tx.wait();
      if (!receipt || receipt.status !== 1) throw new Error("The exchange transaction did not complete successfully.");
      setStatus("Trade confirmed successfully on Polygon Mainnet.", "success");
      const paidAmount = formatAmount(raw) + (tradeMode === "buy" ? " POL" : " NAVAA");
      const receivedAmount = formatAmount(quote.output) + (tradeMode === "buy" ? " NAVAA" : " POL");
      showExchangeSuccess(tradeMode, paidAmount, receivedAmount, tx.hash);
      $("exAmount").value = "";
      currentQuote = null;
      refreshAfterTrade = true;
    } catch (error) {
      const message = error.code === 4001 || error.code === "ACTION_REJECTED"
        ? "Transaction was rejected in your wallet."
        : (error.shortMessage || error.reason || error.message || "Transaction failed.");
      setStatus(message, "error");
    } finally {
      busy = false;
      updateTradeButton();
      if (refreshAfterTrade) await refreshData();
      else if ($("exAmount").value.trim()) scheduleQuote();
    }
  }

  function setMax() {
    if (!account) {
      setStatus("Connect your wallet to use MAX.", "warning");
      return;
    }
    let value = mode === "buy" ? polBalance * 98n / 100n : navaaBalance;
    if (mode === "buy" && value > 0n) value = value > 20000000000000000n ? value - 20000000000000000n : value;
    $("exAmount").value = ethers.formatUnits(value, 18);
    updateQuoteVisibility();
    updateRateDisplay();
    scheduleQuote();
  }

  function bindEvents() {
    document.querySelectorAll("[data-ex-success-close]").forEach(node => node.addEventListener("click", closeExchangeSuccess));
    $("exSuccessDone")?.addEventListener("click", () => {
      const next = $("exSuccessDone").dataset.next;
      closeExchangeSuccess();
      if (next === "sell") {
        mode = "sell";
        updateModeUI();
        updateTradeButton();
      }
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !$("exSuccessModal")?.hidden) closeExchangeSuccess();
    });
    $("exSwapDirectionBtn")?.addEventListener("click", () => {
      mode = mode === "buy" ? "sell" : "buy";
      updateModeUI();
    });
    $("exAmount").addEventListener("input", () => {
      quoteRequestId++;
      currentQuote = null;
      $("exOutputAmount").textContent = "—";
      $("exFeeValue").textContent = "—";
      $("exMinValue").textContent = "—";
      updateQuoteVisibility();
      updateRateDisplay();
      updateTradeButton();
      scheduleQuote();
    });
    $("exMaxBtn").addEventListener("click", setMax);
    $("exTradeBtn").addEventListener("click", handleTrade);
    $("connectBtn")?.addEventListener("click", () => {
      setTimeout(refreshData, 700);
      setTimeout(refreshData, 1700);
    });
    document.querySelectorAll('[data-page-target="exchange"]').forEach(button => {
      button.addEventListener("click", () => setTimeout(refreshData, 250));
    });
    if (window.ethereum?.on) {
      window.ethereum.on("accountsChanged", () => {
        clearExchangeWalletBalances();
        refreshData();
      });
      window.ethereum.on("chainChanged", () => {
        clearExchangeWalletBalances();
        refreshData();
      });
    }
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && $("pageExchange")?.classList.contains("active")) refreshData();
    });
  }

  function init() {
    if (!$("pageExchange") || !$("exTradeBtn") || typeof ethers === "undefined") return;
    bindEvents();
    updateModeUI();
    refreshData();
    setInterval(() => {
      if (!busy && $("pageExchange")?.classList.contains("active") && Date.now() - lastRefresh > 20000) refreshData();
    }, 5000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
