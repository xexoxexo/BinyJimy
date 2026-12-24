import 'package:flutter/material.dart';
import '../services/web3_auth_service.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final Web3AuthService _authService = Web3AuthService();
  bool _isLoading = false;
  String? _userAddress;

  @override
  void initState() {
    super.initState();
    _authService.initialize(context);
  }

  Future<void> _handleLogin() async {
    setState(() => _isLoading = true);
    try {
      // 1. Koneksikan Wallet jika belum terhubung
      if (!_authService.appKitModal.isConnected) {
        await _authService.connectWallet(context);
      }

      // 2. Jalankan Sign-In with Ethereum
      final result = await _authService.signInWithEthereum();
      if (result != null && result['success'] == true) {
        setState(() {
          _userAddress = result['address'];
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Login Berhasil! Address: $_userAddress')),
        );
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Login Gagal: $e')),
      );
    } finally {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Web3 Auth Flutter')),
      body: Center(
        child: _isLoading
            ? const CircularProgressIndicator()
            : Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  if (_userAddress != null)
                    Text('Terhubung: $_userAddress')
                  else
                    ElevatedButton.icon(
                      icon: const Icon(Icons.account_balance_wallet),
                      label: const Text('Login dengan MetaMask'),
                      onPressed: _handleLogin,
                    ),
                ],
              ),
      ),
    );
  }
}