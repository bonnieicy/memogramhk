// js/stripe-utils.js
async function createCheckoutSession(orderData) {
    const user = firebase.auth().currentUser;
    if (!user) {
        alert('Please login first');
        return;
    }

    // Save order to Firestore with pending status
    const orderRef = await db.collection('orders').add({
        ...orderData,
        status: 'pending_payment',
        userId: user.uid,
        customerEmail: user.email,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    // Create checkout session via Cloud Function
    const createSession = firebase.functions().httpsCallable('ext-stripe-firestore-payments-createCheckoutSession');
    
    try {
        const result = await createSession({
            success_url: `${window.location.origin}/order-success.html?order=${orderRef.id}`,
            cancel_url: `${window.location.origin}/cart.html`,
            customer_email: user.email,
            line_items: orderData.items.map(item => ({
                price_data: {
                    currency: 'hkd',
                    product_data: {
                        name: item.name,
                        description: `${item.size} - ${item.quantity} photos`
                    },
                    unit_amount: item.unitPrice * 100, // Stripe uses cents
                },
                quantity: item.quantity
            })),
            mode: 'payment',
            // Optional: metadata
            metadata: {
                orderId: orderRef.id,
                userId: user.uid
            }
        });

        // Redirect to Stripe Checkout
        if (result.data && result.data.url) {
            window.location.href = result.data.url;
        } else {
            alert('Failed to create checkout session.');
        }
    } catch (error) {
        console.error('Error creating checkout session:', error);
        alert('Payment setup failed: ' + error.message);
    }
}